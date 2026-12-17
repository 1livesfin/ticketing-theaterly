import { dbStore, subscribeToSeats, SeatEvent } from "@/lib/db-store";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ showId: string }> }
) {
  const { showId } = await params;
  const encoder = new TextEncoder();

  let unsubscribe: (() => void) | null = null;
  let heartbeatTimer: NodeJS.Timeout | null = null;

  const stream = new ReadableStream({
    async start(controller) {
      try {
        // Send initial seats snapshot
        const initialSeats = await dbStore.getSeatsByShowId(showId);
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              type: "INITIAL_STATE",
              showId,
              seats: initialSeats,
            })}\n\n`
          )
        );

        // Subscribe to real-time seat changes
        unsubscribe = subscribeToSeats(showId, (event: SeatEvent) => {
          try {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify(event)}\n\n`)
            );
          } catch {
            // Controller might be closed
          }
        });

        // Send heartbeat ping every 15s to keep connection alive
        heartbeatTimer = setInterval(() => {
          try {
            controller.enqueue(encoder.encode(`: ping\n\n`));
          } catch {
            if (heartbeatTimer) clearInterval(heartbeatTimer);
          }
        }, 15000);
      } catch (err) {
        console.error("SSE stream start error:", err);
        controller.close();
      }
    },
    cancel() {
      if (unsubscribe) unsubscribe();
      if (heartbeatTimer) clearInterval(heartbeatTimer);
    },
  });

  // Also clean up if client aborts request
  req.signal.addEventListener("abort", () => {
    if (unsubscribe) unsubscribe();
    if (heartbeatTimer) clearInterval(heartbeatTimer);
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

/** An expected failure that a route can report to the player as is. */
export class RoomError extends Error {
  statusCode: number;
  data?: unknown;

  constructor(statusCode: number, message: string, data?: unknown) {
    super(message);
    this.name = "RoomError";
    this.statusCode = statusCode;
    this.data = data;
  }
}

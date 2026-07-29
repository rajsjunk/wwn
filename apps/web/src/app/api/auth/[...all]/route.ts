import { getAuth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

function handlers() {
  return toNextJsHandler(getAuth());
}

export async function GET(request: Request) {
  return handlers().GET(request);
}

export async function POST(request: Request) {
  return handlers().POST(request);
}

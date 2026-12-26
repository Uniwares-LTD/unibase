import {
  unstable_isUnrecognizedActionError,
  unstable_rethrow,
} from "next/navigation";
import { diagnostics } from "./diagnostics";

type SaveState = { message: string; saved: boolean };

/**
 * Runs a save Server Action for a form. A lost connection rejects the call, and
 * an uncaught rejection in a form action replaces the page and drops the edits.
 * The save may still have reached the server, so `unconfirmed` must not claim
 * that it failed. Next.js control flow (redirects) still passes through, and so
 * does a page older than the deployment, which only a reload can fix.
 */
export async function formSave(
  save: () => Promise<SaveState>,
  unconfirmed: string,
): Promise<SaveState> {
  try {
    return await save();
  } catch (error) {
    unstable_rethrow(error);
    if (unstable_isUnrecognizedActionError(error)) throw error;
    diagnostics.record("request");
    return { message: unconfirmed, saved: false };
  }
}

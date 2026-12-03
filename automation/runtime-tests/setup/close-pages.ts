import { afterEach } from "vitest";
import { closeOpenPages } from "../lib/session.ts";

afterEach(closeOpenPages);

import { describe, expect, it } from "vitest";
import { formatTime, parseTime, validateRange } from "@/lib/clip-range";

describe("clip range", () => {
  it("accepts a range inside the video", () => expect(validateRange(5, 20, 60)).toBeNull());
  it("rejects end before start", () => expect(validateRange(20, 5, 60)).not.toBeNull());
  it("rejects end past the video", () => expect(validateRange(50, 61, 60)).not.toBeNull());
  it("rejects when no video is loaded", () => expect(validateRange(0, 5, 0)).not.toBeNull());
  it("parses mm:ss and seconds", () => {
    expect(parseTime("1:15.5")).toBe(75.5);
    expect(parseTime("90")).toBe(90);
    expect(parseTime("abc")).toBeNaN();
  });
  it("formats seconds", () => expect(formatTime(75.5)).toBe("1:15.5"));
});

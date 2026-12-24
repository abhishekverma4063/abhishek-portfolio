import { ImageResponse } from "next/og";
import { profile } from "@/data/portfolio";

export const size = {
  width: 64,
  height: 64,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#070609",
          border: "4px solid #e11d48",
          borderRadius: "16px",
          color: "#f4f4f5",
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: "-0.04em",
        }}
      >
        {profile.initials}
      </div>
    ),
    { ...size }
  );
}

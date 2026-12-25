// Camera presets for the GSD calculator, checked 12.12.2026.
// DJI publishes the real focal length only for the Phantom 4 RTK. For the others the sensor size is the
// nominal format size and the real focal length comes from photo EXIF data in published tests
// (`approximate: true`), so the page tells the visitor to check their own camera.
import type { CameraSpec } from "./gsd.js";

export interface CameraPreset extends CameraSpec {
  id: string;
  name: string;
  approximate: boolean;
  sources: string[];
}

export const cameraPresets: CameraPreset[] = [
  {
    id: "phantom4rtk",
    name: "DJI Phantom 4 RTK",
    sensorWidthMm: 13.2,
    sensorHeightMm: 8.8,
    focalMm: 8.8,
    imageWidthPx: 5472,
    imageHeightPx: 3648,
    approximate: false,
    sources: ["https://www.dji.com/support/product/phantom-4-rtk"],
  },
  {
    id: "mavic3e",
    name: "DJI Mavic 3 Enterprise (wide)",
    sensorWidthMm: 17.3,
    sensorHeightMm: 13.0,
    focalMm: 12.29,
    imageWidthPx: 5280,
    imageHeightPx: 3956,
    approximate: true,
    sources: ["https://enterprise.dji.com/mavic-3-enterprise/specs"],
  },
  {
    id: "mavic3pro",
    name: "DJI Mavic 3 Pro (Hasselblad main camera)",
    sensorWidthMm: 17.3,
    sensorHeightMm: 13.0,
    focalMm: 12.29,
    imageWidthPx: 5280,
    imageHeightPx: 3956,
    approximate: true,
    sources: ["https://www.dji.com/mavic-3-pro/specs"],
  },
  {
    id: "mini4pro12",
    name: "DJI Mini 4 Pro (12 MP photos)",
    sensorWidthMm: 9.6,
    sensorHeightMm: 7.2,
    focalMm: 6.72,
    imageWidthPx: 4032,
    imageHeightPx: 3024,
    approximate: true,
    sources: ["https://www.dji.com/mini-4-pro/specs"],
  },
];

// Betaflight names and defaults, read from the firmware source (tag 2026.12.2):
// pg/rpm_filter.c, flight/rpm_filter.c, sensors/gyro.h, flight/pid.h, pg/dyn_notch.c,
// pg/motor.h, drivers/dshot.c. RPM filter, lowpass and D-term filters all run at the PID loop
// rate (gyro.targetLooptime), after the gyro samples have been reduced to that rate.

export const BF_VERSION = "2026.12";
export const RPM_FILTER_MIN_HZ = 100;
/** The notch fades in between min_hz and min_hz + fade range. */
export const RPM_FILTER_FADE_RANGE_HZ = 50;
/** Notches are held at this share of the loop rate and do not follow the motor above it. */
export const RPM_FILTER_MAX_SHARE = 0.48;
export const GYRO_LPF1_HZ: [number, number] = [250, 500];
export const DTERM_LPF1_HZ: [number, number] = [75, 150];
export const MOTOR_POLES_MIN = 4;
export const ERPM_PER_LSB = 100;

export const CLI = { bidir: "dshot_bidir", poles: "motor_poles", harmonics: "rpm_filter_harmonics" } as const;

// Working thresholds of this calculator, not Betaflight values.
export const CONTROL_BAND_HZ = 100;
export const LOW_ALIAS_HZ = 150;
export const LOW_NOISE_HZ = 250;

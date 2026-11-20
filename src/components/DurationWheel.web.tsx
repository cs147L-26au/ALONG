import type { DurationWheelProps } from "./DurationWheel";
import { colors } from "../theme/theme";

/** The browser equivalent of the native wheel, with identical allowed values. */
export function DurationWheel({
  label,
  values,
  value,
  disabled,
  onChange,
}: DurationWheelProps) {
  return (
    <label
      style={{
        flex: 1,
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        fontFamily: "Inter",
        fontSize: 14,
        lineHeight: "20px",
        textAlign: "center",
        color: colors.text,
      }}
    >
      {label}
      <select
        aria-label={label}
        disabled={disabled}
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
        style={{
          width: "100%",
          minHeight: 64,
          fontFamily: "Inter",
          fontSize: 24,
          fontVariantNumeric: "tabular-nums",
          textAlign: "center",
          color: colors.text,
          background: colors.card,
          border: `1px solid ${colors.border}`,
          borderRadius: 18,
          padding: "10px",
          opacity: disabled ? 0.45 : 1,
        }}
      >
        {values.map((item) => (
          <option key={item} value={item}>
            {String(item).padStart(2, "0")}
          </option>
        ))}
      </select>
    </label>
  );
}

import { Accessor } from "ags"
import { percent } from "../../utils/format"

interface Props {
  icon: Accessor<string> | string
  value: Accessor<number>
  onChange: (value: number) => void
  onIconClicked?: () => void
  tooltip?: string
}

/** Icon, slider and percentage in one row. The icon can act as a button. */
export default function LevelSlider({ icon, value, onChange, onIconClicked, tooltip }: Props) {
  return (
    <box class="level" spacing={8}>
      <button
        class="icon-button"
        canTarget={onIconClicked !== undefined}
        focusable={onIconClicked !== undefined}
        tooltipText={tooltip ?? ""}
        onClicked={() => onIconClicked?.()}
      >
        <image iconName={icon} pixelSize={16} />
      </button>
      <slider
        hexpand
        value={value}
        onChangeValue={(_, _scroll, next) => {
          onChange(Math.min(1, Math.max(0, next)))
          return false
        }}
      />
      <label class="numeric" widthChars={4} xalign={1} label={value.as(percent)} />
    </box>
  )
}

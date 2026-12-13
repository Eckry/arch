import { Accessor } from "ags"
import { percent } from "../../utils/format"

const LONGEST = "100%".length

/** Percentage that always takes the same space, so nothing around it moves. */
export default function Percent({ value, xalign = 0 }: { value: Accessor<number>; xalign?: number }) {
  return <label class="numeric" widthChars={LONGEST} xalign={xalign} label={value.as(percent)} />
}

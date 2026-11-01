import type { Accessor } from "ags"

interface Props {
  activated: Accessor<boolean>
  className: string
}

export default function Checkbox({ activated, className }: Props) {
  return (
    <switch class={className} active={activated} />
  )
}

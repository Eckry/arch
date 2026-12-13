import AstalNotifd from "gi://AstalNotifd"
import { createBinding, createState } from "ags"

type Notification = AstalNotifd.Notification
const { CRITICAL } = AstalNotifd.Urgency

const POPUP_MS = 5000
const MAX_HISTORY = 50

const notifd = AstalNotifd.get_default()
// Timeouts only hide the popup, so the notification stays in the history.
notifd.ignoreTimeout = true

// Kept here because notifd.notifications holds weak references, which are not
// safe to read while a notification closes. Newest first.
const [history, setHistory] = createState<Notification[]>([])
const [popups, setPopups] = createState<Notification[]>([])

const timers = new Map<number, ReturnType<typeof setTimeout>>()

const without = (id: number) => (list: Notification[]) => list.filter((n) => n.id !== id)

function popupDuration(notification: Notification) {
  if (notification.urgency === CRITICAL) return 0
  return notification.expireTimeout > 0 ? notification.expireTimeout : POPUP_MS
}

/** Keeps the popup on screen, for example under the mouse. */
export function holdPopup({ id }: Notification) {
  const timer = timers.get(id)
  if (timer) clearTimeout(timer)
  timers.delete(id)
}

/** Hides the popup after its time. Critical ones wait to be closed. */
export function releasePopup(notification: Notification) {
  holdPopup(notification)
  const duration = popupDuration(notification)
  if (duration > 0) {
    timers.set(
      notification.id,
      setTimeout(() => hidePopup(notification), duration),
    )
  }
}

function hidePopup(notification: Notification) {
  holdPopup(notification)
  setPopups(without(notification.id))
  if (notification.transient) notification.dismiss()
}

export function hidePopups() {
  popups.peek().forEach(hidePopup)
}

function add(id: number) {
  const notification = notifd.get_notification(id)
  if (!notification) return

  const next = [notification, ...without(id)(history.peek())]
  setHistory(next.slice(0, MAX_HISTORY))
  next.slice(MAX_HISTORY).forEach((old) => old.dismiss())

  if (notifd.dontDisturb && notification.urgency !== CRITICAL) return
  setPopups((list) => [notification, ...without(id)(list)])
  releasePopup(notification)
}

function remove(id: number) {
  const timer = timers.get(id)
  if (timer) clearTimeout(timer)
  timers.delete(id)
  setHistory(without(id))
  setPopups(without(id))
}

// Those saved before the bar restarted.
setHistory([...notifd.notifications].sort((a, b) => b.time - a.time))
notifd.connect("notified", (_, id) => add(id))
notifd.connect("resolved", (_, id) => remove(id))

export const dontDisturb = createBinding(notifd, "dontDisturb")

export function setDontDisturb(enabled: boolean) {
  if (notifd.dontDisturb !== enabled) notifd.dontDisturb = enabled
}

export function clearHistory() {
  for (const notification of history.peek()) notification.dismiss()
}

export { history, popups }

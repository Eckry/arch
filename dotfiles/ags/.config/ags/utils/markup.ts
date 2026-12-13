import GLib from "gi://GLib"
import Pango from "gi://Pango"

/** Apps may send text with invalid markup, which GTK would refuse to show. */
export function safeMarkup(text: string) {
  try {
    Pango.parse_markup(text, -1, "\0")
    return text
  } catch {
    return GLib.markup_escape_text(text, -1)
  }
}

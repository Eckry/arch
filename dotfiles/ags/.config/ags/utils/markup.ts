import GLib from "gi://GLib"
import Pango from "gi://Pango"

/**
 * Pango does not know <a> tags, so a body with a link (browsers add one with
 * the site) failed the check below and was shown raw. Only the link's text is
 * kept: clicking the card already opens the app.
 */
const LINK_TAG = /<\/?a(\s[^>]*)?>/g

/** Apps may send text with invalid markup, which GTK would refuse to show. */
export function safeMarkup(text: string) {
  const withoutLinks = text.replace(LINK_TAG, "")
  try {
    Pango.parse_markup(withoutLinks, -1, "\0")
    return withoutLinks
  } catch {
    return GLib.markup_escape_text(withoutLinks, -1)
  }
}

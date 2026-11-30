// The tree's tools, beside the filter: dotfiles and collapse all.
import { foldersTo } from "../files/filter.js";
import { IconButton } from "./ui.js";

const DOTFILES = "better-files.dotfiles";
const IGNORED = "better-files.ignored";

// Shown unless turned off, and remembered on this computer. Storage can be missing or
// refuse, and then the choice lasts until Herdr restarts.
export function savedDotfiles() {
  try {
    return localStorage.getItem(DOTFILES) !== "false";
  } catch {
    return true;
  }
}

// Off unless turned on: Git-ignored files are left out of the filter by default, since a
// build folder or node_modules can hold tens of thousands of them.
export function savedIgnored() {
  try {
    return localStorage.getItem(IGNORED) === "true";
  } catch {
    return false;
  }
}

export const toolMethods = {
  toggleDotfiles(cx) {
    this.dotfiles = !this.dotfiles;
    try {
      localStorage.setItem(DOTFILES, String(this.dotfiles));
    } catch {
      // Not remembered, but still applied.
    }
    cx.notify();
  },

  // Read the filter's list again, now with Git-ignored files or without them.
  toggleIgnored(cx) {
    this.searchIgnored = !this.searchIgnored;
    try {
      localStorage.setItem(IGNORED, String(this.searchIgnored));
    } catch {
      // Not remembered, but still applied.
    }
    this.index = null;
    this.indexError = null;
    this.matched = null;
    this.indexGeneration = (this.indexGeneration ?? 0) + 1;
    this.ensureIndex(cx);
    cx.notify();
  },

  // A marker in a folder that closes moves to the folder at the top.
  collapseAll(cx) {
    this.folders.clear();
    for (const path of this.entries.keys()) if (path) this.entries.delete(path);
    for (const path of this.folderLists.keys()) if (path) this.folderLists.delete(path);
    this.allocateEntries();
    if (this.cursor?.includes("/")) this.cursor = foldersTo(this.cursor, false)[0];
    cx.notify();
  },

  toolButtons() {
    const filtering = Boolean(this.filterText());
    return [
      IconButton({
        id: "files-tool-dotfiles",
        icon: this.dotfiles ? "eye" : "eye-off",
        label: this.dotfiles ? "Hide dotfiles" : "Show dotfiles",
        small: true,
        onClick: (cx) => this.toggleDotfiles(cx),
      }),
      IconButton({
        id: "files-tool-ignored",
        icon: "search-ignored",
        label: this.searchIgnored ? "Leave Git-ignored files out of the filter" : "Search Git-ignored files too",
        small: true,
        active: this.searchIgnored,
        onClick: (cx) => this.toggleIgnored(cx),
      }),
      IconButton({
        id: "files-tool-collapse",
        icon: "chevrons-down-up",
        label: "Collapse all",
        small: true,
        disabled: filtering || this.folders.size === 0,
        onClick: (cx) => this.collapseAll(cx),
      }),
    ];
  },
};

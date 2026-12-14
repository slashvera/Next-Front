const GENDER_KEYS = { M: "Male", F: "Female", O: "Other" };

export function genderKey(person) {
  const raw = person?.gender;
  if (raw && GENDER_KEYS[raw]) return GENDER_KEYS[raw];
  const display = person?.gender_display;
  if (["Male", "Female", "Other"].includes(display)) return display;
  return "unknown";
}

export function fullName(person) {
  return `${person?.first_name || ""} ${person?.last_name || ""}`.trim();
}

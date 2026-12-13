/** Original ornamental geometry; no initials, names or romantic symbols. */
export function createWaxSeal() {
  const seal = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  seal.setAttribute('viewBox', '0 0 100 100'); seal.setAttribute('aria-hidden', 'true'); seal.classList.add('envelope-seal');
  seal.innerHTML = `<path class="wax-rim" d="M50 4C61 2 65 9 74 11S85 20 89 29S94 42 94 51S89 64 87 73S75 85 67 88S55 96 45 93S30 91 23 85S12 75 10 66S3 52 6 42S8 27 16 21S25 10 35 9Z"/>
    <path class="wax-body" d="M50 10C70 9 89 28 88 50S72 89 49 88S10 72 12 49S29 11 50 10Z"/>
    <circle cx="50" cy="49" r="29"/><circle cx="50" cy="49" r="25"/>
    <path d="M50 30L67 49L50 68L33 49ZM50 38L59 49L50 60L41 49ZM50 21V25M50 73V77M22 49H26M74 49H78"/>`;
  return seal;
}

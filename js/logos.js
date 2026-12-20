/* Client logos — original illustrative marks for the fictional sample clients (index = CLIENTS index). */
const CL_LOGO = [
  /* 0 Yanbu Green Cement — stacked hex blocks */
  `<svg viewBox="0 0 64 64"><path d="M22 14l10-6 10 6v12l-10 6-10-6z" fill="#5E8A3C"/><path d="M12 32l10-6 10 6v12l-10 6-10-6z" fill="#8FB46E"/><path d="M32 32l10-6 10 6v12l-10 6-10-6z" fill="#3F5D27"/></svg>`,
  /* 1 Jubail Advanced Polymers — molecule */
  `<svg viewBox="0 0 64 64"><g stroke="#1E6E8C" stroke-width="3.2" stroke-linecap="round"><path d="M32 18v14M32 32 19 42M32 32l13 10M19 42v-0M45 42"/></g><circle cx="32" cy="14" r="7" fill="#1E6E8C"/><circle cx="32" cy="32" r="6" fill="#2FA4C2"/><circle cx="17" cy="44" r="7" fill="#2FA4C2"/><circle cx="47" cy="44" r="7" fill="#0F4C63"/></svg>`,
  /* 2 Tabuk Food Processing — wheat ear */
  `<svg viewBox="0 0 64 64"><path d="M32 56V20" stroke="#B9770E" stroke-width="3" stroke-linecap="round"/><g fill="#E0A100"><ellipse cx="32" cy="14" rx="4" ry="7"/><ellipse cx="25" cy="24" rx="4" ry="7" transform="rotate(-35 25 24)"/><ellipse cx="39" cy="24" rx="4" ry="7" transform="rotate(35 39 24)"/><ellipse cx="25" cy="35" rx="4" ry="7" transform="rotate(-35 25 35)"/><ellipse cx="39" cy="35" rx="4" ry="7" transform="rotate(35 39 35)"/></g></svg>`,
  /* 3 Riyadh Smart Packaging — isometric box */
  `<svg viewBox="0 0 64 64"><path d="M32 8 54 20 32 32 10 20z" fill="#8E6BE8"/><path d="M10 20l22 12v24L10 44z" fill="#6A47D6"/><path d="M54 20 32 32v24l22-12z" fill="#4B2FA8"/><path d="M21 14l22 12v8" stroke="#fff" stroke-width="2.4" fill="none" stroke-linejoin="round"/></svg>`,
  /* 4 Dammam Steel Pipes — stacked pipe ends */
  `<svg viewBox="0 0 64 64"><circle cx="20" cy="42" r="12" fill="#47607A"/><circle cx="44" cy="42" r="12" fill="#2E4257"/><circle cx="32" cy="21" r="12" fill="#7C93AB"/><g fill="#fff"><circle cx="20" cy="42" r="5.5"/><circle cx="44" cy="42" r="5.5"/><circle cx="32" cy="21" r="5.5"/></g><path d="M6 59h52" stroke="#C0392B" stroke-width="3" stroke-linecap="round"/></svg>`,
  /* 5 Qassim Dates — palm */
  `<svg viewBox="0 0 64 64"><path d="M32 56c0-14 1-24 0-34" stroke="#7A4E21" stroke-width="3.4" stroke-linecap="round" fill="none"/><g fill="#5E8A3C"><path d="M32 22c-6-8-16-9-22-4 8-1 15 1 22 4z"/><path d="M32 22c6-8 16-9 22-4-8-1-15 1-22 4z"/><path d="M32 22c-2-9-9-14-17-14 7 3 12 8 17 14z"/><path d="M32 22c2-9 9-14 17-14-7 3-12 8-17 14z"/></g><g fill="#A0522D"><circle cx="27" cy="30" r="3.4"/><circle cx="37" cy="30" r="3.4"/><circle cx="32" cy="33" r="3.4"/></g></svg>`,
  /* 6 Rabigh Pharmaceutical — capsule + cross */
  `<svg viewBox="0 0 64 64"><g transform="rotate(-40 32 32)"><rect x="12" y="22" width="40" height="20" rx="10" fill="#0E7A7A"/><path d="M32 22h10a10 10 0 0 1 0 20H32z" fill="#4FC1B6"/></g><path d="M48 8v12M42 14h12" stroke="#E05252" stroke-width="3.6" stroke-linecap="round"/></svg>`,
  /* 7 Hail Dairy — milk drop */
  `<svg viewBox="0 0 64 64"><path d="M32 6C24 18 16 28 16 38a16 16 0 0 0 32 0C48 28 40 18 32 6z" fill="#2A6193"/><path d="M24 40c0 5 3 8 8 9" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="42" cy="22" r="3" fill="#7FB3E0"/></svg>`,
  /* 8 Jeddah Aluminium Extrusion — extrusion profile */
  `<svg viewBox="0 0 64 64"><path d="M14 12h36v10H38v20h12v10H14V42h12V22H14z" fill="#9AA6B2"/><path d="M14 12h36v4H14zM14 42h12v4H14zM38 42h12v4H38z" fill="#5C6B7A"/><path d="M8 58h48" stroke="#1F3B57" stroke-width="3" stroke-linecap="round"/></svg>`,
  /* 9 Sudair Solar Glass — sun over panel */
  `<svg viewBox="0 0 64 64"><circle cx="32" cy="22" r="9" fill="#F2A600"/><g stroke="#F2A600" stroke-width="3" stroke-linecap="round"><path d="M32 4v5M14 22h5M45 22h5M19 9l3.5 3.5M45 9l-3.5 3.5"/></g><path d="M10 40h44l-6 18H16z" fill="#1F4E79"/><path d="M24 40l-3 18M40 40l3 18M13 49h38" stroke="#8EC1EA" stroke-width="2"/></svg>`,
];
const clLogo = ci => CL_LOGO[ci] || '';

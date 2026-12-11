/* Власні SVG-ілюстрації пристроїв. Малюються кодом, щоб перефарбовувати їх під обраний колір. */
(function () {
  let uid = 0;

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  }
  function rgbToHex(rgb) {
    return '#' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  }
  // amount > 0 світлішає, < 0 темнішає
  function shade(hex, amount) {
    const rgb = hexToRgb(hex);
    const target = amount > 0 ? 255 : 0;
    const a = Math.abs(amount);
    return rgbToHex(rgb.map(v => v + (target - v) * a));
  }
  function luminance(hex) {
    const [r, g, b] = hexToRgb(hex).map(v => v / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  // Відносна яскравість за WCAG — для перевірки контрасту корпусу з фоном
  function relLum(hex) {
    const [r, g, b] = hexToRgb(hex).map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  // Усі фони ілюстрацій мають яскравість близько 0.78; якщо корпус з ним зливається (< 3:1), додаємо контур
  const BG_LUM = 0.78;
  const needsEdge = c => {
    const l = relLum(c);
    return (Math.max(l, BG_LUM) + 0.05) / (Math.min(l, BG_LUM) + 0.05) < 3;
  };
  const edgeFilter = id => `<filter id="e${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
      <feMorphology in="SourceAlpha" operator="dilate" radius="1.4" result="d"/>
      <feFlood flood-color="#6B6E74"/><feComposite in2="d" operator="in" result="o"/>
      <feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>`;

  // Дата на екрані телефона — сьогоднішня за київським часом
  let todayText = '';
  function today() {
    if (!todayText) {
      try {
        todayText = new Intl.DateTimeFormat('uk-UA', { timeZone: 'Europe/Kyiv', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()).replace(/[<>&"]/g, '');
      } catch (e) { todayText = ''; }
    }
    return todayText;
  }

  function defs(id, c) {
    return `<defs>
      <linearGradient id="b${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${shade(c, 0.18)}"/><stop offset="1" stop-color="${shade(c, -0.14)}"/>
      </linearGradient>
      <linearGradient id="s${id}" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stop-color="#2D3542"/><stop offset="1" stop-color="#14171C"/>
      </linearGradient>
      <radialGradient id="g${id}" cx="0.3" cy="0.25" r="0.8">
        <stop offset="0" stop-color="#FF7A45" stop-opacity="0.75"/><stop offset="0.55" stop-color="#7A5BD6" stop-opacity="0.25"/><stop offset="1" stop-color="#14171C" stop-opacity="0"/>
      </radialGradient>
    </defs>`;
  }
  const shadow = (cx, w, y = 222) => `<ellipse cx="${cx}" cy="${y}" rx="${w}" ry="7" fill="#16181B" opacity="0.12"/>`;
  const screen = (id, x, y, w, h, r) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#s${id})"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#g${id})"/>`;

  const draw = {
    phone(id, c) {
      const d = shade(c, -0.35);
      return `${shadow(165, 90)}
      <rect x="150" y="26" width="98" height="192" rx="20" fill="url(#b${id})"/>
      <rect x="150.5" y="26.5" width="97" height="191" rx="19.5" fill="none" stroke="${shade(c, -0.25)}" stroke-opacity="0.5"/>
      <rect x="192" y="38" width="46" height="64" rx="14" fill="${shade(c, -0.12)}"/>
      <circle cx="208" cy="56" r="10" fill="${d}"/><circle cx="208" cy="56" r="5" fill="#1B1E24"/>
      <circle cx="208" cy="84" r="10" fill="${d}"/><circle cx="208" cy="84" r="5" fill="#1B1E24"/>
      <circle cx="228" cy="70" r="3.5" fill="${shade(c, 0.45)}"/>
      <rect x="84" y="18" width="100" height="200" rx="20" fill="#17191D"/>
      ${screen(id, 89, 23, 90, 190, 16)}
      <circle cx="134" cy="33" r="3.2" fill="#07080A"/>
      <text x="134" y="78" text-anchor="middle" font-family="Unbounded, sans-serif" font-size="22" font-weight="600" fill="#F4F2EC">12:30</text>
      <text x="134" y="94" text-anchor="middle" font-family="Onest, sans-serif" font-size="8.5" fill="#C9CCD1">${today()}</text>
      <rect x="99" y="160" width="32" height="32" rx="9" fill="#F4F2EC" fill-opacity="0.16"/>
      <rect x="137" y="160" width="32" height="32" rx="9" fill="#F4F2EC" fill-opacity="0.16"/>
      <rect x="118" y="204" width="32" height="3" rx="1.5" fill="#F4F2EC" fill-opacity="0.6"/>`;
    },
    laptop(id, c) {
      return `${shadow(160, 135, 214)}
      <rect x="62" y="30" width="196" height="138" rx="10" fill="${shade(c, -0.3)}"/>
      <rect x="62.5" y="30.5" width="195" height="137" rx="9.5" fill="none" stroke="${shade(c, 0.2)}" stroke-opacity="0.5"/>
      ${screen(id, 70, 38, 180, 122, 5)}
      <rect x="82" y="52" width="72" height="52" rx="6" fill="#F4F2EC" fill-opacity="0.14"/>
      <rect x="162" y="52" width="76" height="22" rx="6" fill="#F4F2EC" fill-opacity="0.14"/>
      <rect x="162" y="82" width="76" height="22" rx="6" fill="#F4F2EC" fill-opacity="0.1"/>
      <rect x="82" y="112" width="156" height="8" rx="4" fill="#F4F2EC" fill-opacity="0.1"/>
      <rect x="138" y="148" width="44" height="5" rx="2.5" fill="#F4F2EC" fill-opacity="0.5"/>
      <path d="M40 170 H280 L292 196 Q293 202 287 202 H33 Q27 202 28 196 Z" fill="url(#b${id})"/>
      <path d="M40 170 H280 L283 176 H37 Z" fill="${shade(c, -0.18)}"/>
      <rect x="138" y="170" width="44" height="5" rx="2.5" fill="${shade(c, -0.28)}"/>
      <rect x="28" y="198" width="264" height="5" rx="2.5" fill="${shade(c, -0.22)}"/>`;
    },
    tablet(id, c) {
      return `${shadow(160, 118)}
      <rect x="44" y="36" width="232" height="168" rx="18" fill="url(#b${id})"/>
      <rect x="52" y="44" width="216" height="152" rx="11" fill="#17191D"/>
      ${screen(id, 55, 47, 210, 146, 9)}
      <circle cx="160" cy="40" r="2" fill="${shade(c, -0.4)}"/>
      <rect x="70" y="64" width="96" height="10" rx="5" fill="#F4F2EC" fill-opacity="0.55"/>
      <rect x="70" y="82" width="64" height="7" rx="3.5" fill="#F4F2EC" fill-opacity="0.25"/>
      <rect x="70" y="110" width="58" height="66" rx="8" fill="#F4F2EC" fill-opacity="0.14"/>
      <rect x="136" y="110" width="58" height="66" rx="8" fill="#F4F2EC" fill-opacity="0.14"/>
      <rect x="202" y="110" width="48" height="66" rx="8" fill="#F4F2EC" fill-opacity="0.14"/>
      <rect x="284" y="52" width="7" height="150" rx="3.5" fill="${shade(c, -0.1)}" transform="rotate(8 287 127)"/>
      <path d="M284.5 200 l3 12 l3 -12 z" fill="${shade(c, -0.45)}" transform="rotate(8 287 127)"/>`;
    },
    ereader(id, c) {
      return `${shadow(160, 70)}
      <rect x="104" y="20" width="112" height="198" rx="14" fill="url(#b${id})"/>
      <rect x="114" y="32" width="92" height="160" rx="4" fill="#E9E6DE"/>
      <rect x="124" y="46" width="52" height="7" rx="2" fill="#3A3C40"/>
      ${[64, 74, 84, 94, 104, 114, 124, 134, 144, 154, 164].map((y, i) => `<rect x="124" y="${y}" width="${i % 4 === 3 ? 44 : 72}" height="3.4" rx="1.7" fill="#5A5C60" fill-opacity="0.7"/>`).join('')}
      <text x="160" y="184" text-anchor="middle" font-family="Onest, sans-serif" font-size="7" fill="#5A5C60">42</text>
      <rect x="146" y="202" width="28" height="4" rx="2" fill="${shade(c, -0.3)}"/>`;
    },
    headphones(id, c) {
      const d = shade(c, -0.3);
      return `${shadow(160, 100)}
      <path d="M86 132 C86 40 234 40 234 132" fill="none" stroke="${shade(c, -0.15)}" stroke-width="16" stroke-linecap="round"/>
      <path d="M86 132 C86 40 234 40 234 132" fill="none" stroke="${shade(c, 0.25)}" stroke-width="4" stroke-linecap="round" stroke-opacity="0.6" transform="translate(0 -3)"/>
      <rect x="78" y="112" width="16" height="30" rx="6" fill="${d}"/>
      <rect x="226" y="112" width="16" height="30" rx="6" fill="${d}"/>
      <rect x="54" y="122" width="56" height="88" rx="26" fill="url(#b${id})"/>
      <rect x="210" y="122" width="56" height="88" rx="26" fill="url(#b${id})"/>
      <rect x="96" y="130" width="22" height="72" rx="11" fill="${d}"/>
      <rect x="202" y="130" width="22" height="72" rx="11" fill="${d}"/>
      <circle cx="74" cy="190" r="2.5" fill="${shade(c, 0.4)}"/>
      <rect x="252" y="150" width="3" height="16" rx="1.5" fill="${shade(c, -0.25)}"/>`;
    },
    earbuds(id, c) {
      const d = shade(c, -0.2);
      return `${shadow(160, 90)}
      <rect x="96" y="120" width="128" height="94" rx="40" fill="url(#b${id})"/>
      <path d="M100 150 H220" stroke="${shade(c, -0.18)}" stroke-width="2"/>
      <circle cx="160" cy="178" r="3" fill="#2EB872"/>
      <g transform="rotate(-18 112 74)">
        <circle cx="112" cy="70" r="24" fill="url(#b${id})"/>
        <circle cx="112" cy="70" r="11" fill="${d}"/>
        <rect x="104" y="80" width="16" height="44" rx="8" fill="url(#b${id})"/>
      </g>
      <g transform="rotate(18 208 74)">
        <circle cx="208" cy="70" r="24" fill="url(#b${id})"/>
        <circle cx="208" cy="70" r="11" fill="${d}"/>
        <rect x="200" y="80" width="16" height="44" rx="8" fill="url(#b${id})"/>
      </g>`;
    },
    speaker(id, c) {
      const dots = [];
      for (let r = 0; r < 7; r++) for (let k = 0; k < 7; k++) dots.push(`<circle cx="${124 + k * 12}" cy="${88 + r * 12}" r="2.6" fill="${shade(c, -0.35)}"/>`);
      return `${shadow(160, 78)}
      <rect x="96" y="44" width="128" height="172" rx="34" fill="url(#b${id})"/>
      <rect x="108" y="72" width="104" height="104" rx="22" fill="${shade(c, -0.12)}"/>
      ${dots.join('')}
      <rect x="140" y="54" width="40" height="8" rx="4" fill="${shade(c, -0.3)}"/>
      <circle cx="160" cy="196" r="5" fill="${shade(c, 0.35)}"/>
      <path d="M224 70 C252 70 252 108 236 120" fill="none" stroke="#2A2C30" stroke-width="5" stroke-linecap="round"/>`;
    },
    watch(id, c) {
      return `${shadow(160, 60)}
      <rect x="128" y="10" width="64" height="72" rx="14" fill="${shade(c, -0.08)}"/>
      <rect x="128" y="160" width="64" height="66" rx="14" fill="${shade(c, -0.08)}"/>
      ${[24, 38, 52].map(y => `<rect x="134" y="${y}" width="52" height="2" fill="${shade(c, -0.25)}" opacity="0.6"/>`).join('')}
      <circle cx="160" cy="194" r="4" fill="${shade(c, -0.3)}"/><circle cx="160" cy="208" r="4" fill="${shade(c, -0.3)}"/>
      <rect x="110" y="64" width="100" height="112" rx="32" fill="url(#b${id})"/>
      <rect x="210" y="100" width="8" height="22" rx="4" fill="${shade(c, -0.2)}"/>
      <rect x="118" y="72" width="84" height="96" rx="26" fill="#121418"/>
      <circle cx="160" cy="120" r="30" fill="none" stroke="#FF6A33" stroke-width="6" stroke-dasharray="150 200" stroke-linecap="round" transform="rotate(-90 160 120)"/>
      <circle cx="160" cy="120" r="21" fill="none" stroke="#7FD49B" stroke-width="6" stroke-dasharray="95 200" stroke-linecap="round" transform="rotate(-90 160 120)"/>
      <circle cx="160" cy="120" r="12" fill="none" stroke="#7FB8F0" stroke-width="6" stroke-dasharray="55 200" stroke-linecap="round" transform="rotate(-90 160 120)"/>`;
    },
    band(id, c) {
      return `${shadow(160, 70)}
      <path d="M100 120 C100 40 220 40 220 120 C220 200 100 200 100 120 Z" fill="none" stroke="${shade(c, -0.05)}" stroke-width="26"/>
      <path d="M100 120 C100 40 220 40 220 120" fill="none" stroke="${shade(c, 0.2)}" stroke-width="4" stroke-opacity="0.5" transform="translate(0 -9)"/>
      <rect x="132" y="150" width="56" height="62" rx="20" fill="#1A1C20"/>
      ${screen(id, 138, 156, 44, 50, 15)}
      <text x="160" y="180" text-anchor="middle" font-family="Unbounded, sans-serif" font-size="11" font-weight="600" fill="#F4F2EC">8 412</text>
      <text x="160" y="193" text-anchor="middle" font-family="Onest, sans-serif" font-size="6.5" fill="#C9CCD1">кроків</text>`;
    },
    console(id, c) {
      const dark = luminance(c) < 0.4;
      return `${shadow(160, 110)}
      <rect x="92" y="18" width="92" height="196" rx="18" fill="url(#b${id})"/>
      <rect x="132" y="18" width="12" height="196" fill="${dark ? '#4A4D53' : '#1D1F23'}"/>
      <rect x="100" y="190" width="24" height="4" rx="2" fill="${shade(c, -0.3)}"/>
      <circle cx="112" cy="40" r="4" fill="#FF6A33"/>
      ${this.gamepad(id, c, 'translate(96 96) scale(0.62)', true)}`;
    },
    gamepad(id, c, transform, nested) {
      const d = shade(c, -0.35);
      const body = `<g ${transform ? `transform="${transform}"` : ''}>
        <path d="M70 70 C90 54 230 54 250 70 C276 92 290 186 262 196 C240 204 222 170 206 156 H114 C98 170 80 204 58 196 C30 186 44 92 70 70 Z" fill="url(#b${id})" stroke="${shade(c, -0.25)}" stroke-opacity="0.5"/>
        <circle cx="112" cy="122" r="20" fill="${d}"/><circle cx="112" cy="122" r="12" fill="${shade(c, -0.5)}"/>
        <circle cx="190" cy="150" r="18" fill="${d}"/><circle cx="190" cy="150" r="10" fill="${shade(c, -0.5)}"/>
        <rect x="124" y="140" width="8" height="26" rx="2" fill="${d}"/><rect x="115" y="149" width="26" height="8" rx="2" fill="${d}"/>
        <circle cx="210" cy="100" r="7" fill="${d}"/><circle cx="226" cy="114" r="7" fill="${d}"/><circle cx="194" cy="114" r="7" fill="${d}"/><circle cx="210" cy="128" r="7" fill="#FF6A33"/>
        <rect x="150" y="96" width="20" height="6" rx="3" fill="${d}"/>
      </g>`;
      return nested ? body : `${shadow(160, 110)}${body}`;
    },
    handheld(id, c) {
      const d = shade(c, -0.35);
      return `${shadow(160, 135)}
      <rect x="20" y="64" width="280" height="118" rx="48" fill="url(#b${id})"/>
      <rect x="82" y="74" width="156" height="98" rx="8" fill="#16181B"/>
      ${screen(id, 86, 78, 148, 90, 5)}
      <path d="M100 150 L130 118 L150 136 L170 108 L218 150 Z" fill="#F4F2EC" fill-opacity="0.16"/>
      <circle cx="198" cy="100" r="8" fill="#FFB38A" fill-opacity="0.8"/>
      <circle cx="52" cy="104" r="14" fill="${d}"/><circle cx="52" cy="104" r="8" fill="${shade(c, -0.5)}"/>
      <rect x="47" y="132" width="10" height="30" rx="2" fill="${d}"/><rect x="37" y="142" width="30" height="10" rx="2" fill="${d}"/>
      <circle cx="268" cy="146" r="14" fill="${d}"/><circle cx="268" cy="146" r="8" fill="${shade(c, -0.5)}"/>
      <circle cx="268" cy="90" r="6" fill="${d}"/><circle cx="282" cy="104" r="6" fill="#FF6A33"/><circle cx="254" cy="104" r="6" fill="${d}"/><circle cx="268" cy="118" r="6" fill="${d}"/>`;
    },
    charger(id, c) {
      return `${shadow(160, 62)}
      <rect x="138" y="22" width="9" height="40" rx="4.5" fill="#A8AAAD"/>
      <rect x="173" y="22" width="9" height="40" rx="4.5" fill="#A8AAAD"/>
      <rect x="108" y="56" width="104" height="156" rx="24" fill="url(#b${id})"/>
      <rect x="108.5" y="56.5" width="103" height="155" rx="23.5" fill="none" stroke="${shade(c, -0.2)}" stroke-opacity="0.6"/>
      <rect x="140" y="132" width="40" height="10" rx="5" fill="#1D1F23"/>
      <rect x="140" y="152" width="40" height="10" rx="5" fill="#1D1F23"/>
      <rect x="136" y="172" width="48" height="14" rx="3" fill="#1D1F23"/>
      <text x="160" y="104" text-anchor="middle" font-family="Unbounded, sans-serif" font-size="15" font-weight="600" fill="${shade(c, -0.45)}">65W</text>`;
    },
    powerbank(id, c) {
      return `${shadow(160, 70)}
      <rect x="104" y="26" width="112" height="190" rx="22" fill="url(#b${id})"/>
      <rect x="104.5" y="26.5" width="111" height="189" rx="21.5" fill="none" stroke="${shade(c, -0.2)}" stroke-opacity="0.6"/>
      <rect x="126" y="52" width="68" height="40" rx="10" fill="#15171B"/>
      <text x="160" y="79" text-anchor="middle" font-family="Unbounded, sans-serif" font-size="16" font-weight="600" fill="#7FD49B">87%</text>
      <rect x="136" y="118" width="48" height="5" rx="2.5" fill="${shade(c, -0.25)}"/>
      <rect x="136" y="130" width="48" height="5" rx="2.5" fill="${shade(c, -0.25)}"/>
      <rect x="140" y="196" width="40" height="8" rx="4" fill="#1D1F23"/>`;
    },
    keyboard(id, c) {
      const keys = [];
      const kc = shade(c, luminance(c) > 0.5 ? 0.45 : 0.24);
      for (let r = 0; r < 5; r++) {
        for (let k = 0; k < 13; k++) {
          const isSpace = r === 4 && k >= 4 && k <= 8;
          if (r === 4 && k > 4 && k <= 8) continue;
          const w = isSpace ? 5 * 18 - 4 : 14;
          const accent = r === 0 && k === 0;
          keys.push(`<rect x="${45 + k * 18}" y="${94 + r * 18}" width="${w}" height="14" rx="3.5" fill="${accent ? '#FF6A33' : kc}"/>`);
        }
      }
      return `${shadow(160, 140, 200)}
      <rect x="28" y="84" width="264" height="106" rx="14" fill="url(#b${id})"/>
      <rect x="28" y="84" width="264" height="106" rx="14" fill="none" stroke="${shade(c, -0.25)}" stroke-opacity="0.5"/>
      ${keys.join('')}
      <rect x="140" y="74" width="40" height="10" rx="3" fill="#A8AAAD"/>`;
    },
    mouse(id, c) {
      return `${shadow(160, 58)}
      <path d="M160 30 C214 30 222 96 220 140 C218 192 194 216 160 216 C126 216 102 192 100 140 C98 96 106 30 160 30 Z" fill="url(#b${id})"/>
      <path d="M160 30 V104" stroke="${shade(c, -0.25)}" stroke-width="2"/>
      <path d="M104 104 C130 110 190 110 216 104" fill="none" stroke="${shade(c, -0.18)}" stroke-width="2"/>
      <rect x="153" y="50" width="14" height="30" rx="7" fill="${shade(c, -0.4)}"/>
      <rect x="157" y="56" width="6" height="18" rx="3" fill="${shade(c, -0.15)}"/>
      <circle cx="160" cy="180" r="4" fill="${shade(c, 0.35)}"/>`;
    }
  };

  /**
   * Повертає SVG-рядок з ілюстрацією.
   * @param {string} type тип пристрою
   * @param {string} color основний колір корпусу
   * @param {string} label текст для aria-label
   */
  window.deviceArt = function (type, color, label) {
    const id = 'a' + (++uid);
    const fn = draw[type] || draw.phone;
    color = /^#[0-9A-Fa-f]{6}$/.test(color || '') ? color : '#3A3C40';
    const body = fn.call(draw, id, color);
    const safe = String(label || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const a11y = label ? `role="img" aria-label="${safe}"` : 'aria-hidden="true"';
    const edge = needsEdge(color);
    const content = edge ? `<defs>${edgeFilter(id)}</defs><g filter="url(#e${id})">${body}</g>` : body;
    return `<svg class="device-art" viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" ${a11y} focusable="false">${defs(id, color)}${content}</svg>`;
  };
})();

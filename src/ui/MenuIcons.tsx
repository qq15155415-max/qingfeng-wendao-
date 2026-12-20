import type { ReactNode } from 'react'

export type MenuIconId =
  | 'character'
  | 'bag'
  | 'meridian'
  | 'mount'
  | 'artifact'
  | 'hidden'
  | 'martial'
  | 'enhance'
  | 'rank'
  | 'pet'
  | 'events'

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg className="menu-icon-svg" viewBox="0 0 32 32" aria-hidden="true">
      {children}
    </svg>
  )
}

export function MenuIcon({ id }: { id: MenuIconId }) {
  switch (id) {
    case 'character':
      return (
        <Svg>
          <path d="M16 4.2c-3.4 0-6 2.5-6 5.7 0 1.6.6 3 1.6 4.1C8.4 15.2 6.4 18 6.4 21.4V26h19.2v-4.6c0-3.4-2-6.2-5.2-7.4 1-1.1 1.6-2.5 1.6-4.1 0-3.2-2.6-5.7-6-5.7Z" fill="#7eb6ff" />
          <path d="M11.2 10.2c.4-2.4 2.3-4.1 4.8-4.1s4.4 1.7 4.8 4.1c-1.3.8-3 1.3-4.8 1.3s-3.5-.5-4.8-1.3Z" fill="#dcecff" />
          <path d="M9.2 21.2h13.6V26H9.2z" fill="#3d6fb8" />
          <path d="M16 14.8 12.6 26h6.8L16 14.8Z" fill="#f0d48a" />
        </Svg>
      )
    case 'bag':
      return (
        <Svg>
          <path d="M11 11.2c0-2.8 2.2-5 5-5s5 2.2 5 5" fill="none" stroke="#f0d48a" strokeWidth="2" />
          <path d="M7.2 12.4h17.6l-1.3 13.2c-.2 1.6-1.5 2.8-3.1 2.8H11.6c-1.6 0-2.9-1.2-3.1-2.8L7.2 12.4Z" fill="#c9843a" />
          <path d="M8.4 12.4h15.2l-.4 3.4H8.8l-.4-3.4Z" fill="#e8b86a" />
          <circle cx="16" cy="19.4" r="2.1" fill="#ffe7a8" />
        </Svg>
      )
    case 'meridian':
      return (
        <Svg>
          <circle cx="16" cy="7.2" r="3.1" fill="#9be7c4" />
          <path d="M16 10.4v13.4" stroke="#7dffe0" strokeWidth="1.8" />
          <path d="M16 14.2c-3.4 1.2-5.6 3.4-6.4 6.6M16 14.2c3.4 1.2 5.6 3.4 6.4 6.6" fill="none" stroke="#7dcea0" strokeWidth="1.6" />
          <circle cx="16" cy="16.4" r="2.2" fill="#ffe7a8" />
          <circle cx="9.2" cy="21.6" r="1.7" fill="#7dffe0" />
          <circle cx="22.8" cy="21.6" r="1.7" fill="#7dffe0" />
          <circle cx="16" cy="25.4" r="1.8" fill="#f0d48a" />
        </Svg>
      )
    case 'mount':
      return (
        <Svg>
          <path d="M8.4 20.8c.4-4.6 3.2-8.6 7.4-9.4 1.8-2.6 4.8-3.6 7.2-2.4 1.2.6 1.8 1.8 1.6 3.1l2.2 1.4-2.4 1.3c.2 2.6-1.2 5.2-3.6 6.4l.8 5.2h-3.2l-.6-4.2h-4.2l-.8 4.2H9.6l.6-4.4c-1.2-.8-1.8-2-1.8-3.2Z" fill="#e0b15a" />
          <path d="M20.8 9.6c1.6.2 2.6 1.4 2.6 2.8l-2.2-.4.8-2.2Z" fill="#f6e0a0" />
          <circle cx="21.6" cy="12.4" r="0.8" fill="#2a1808" />
          <path d="M11.2 26.4h3.2M18.4 26.4h3.2" stroke="#8a6232" strokeWidth="1.6" />
        </Svg>
      )
    case 'artifact':
      return (
        <Svg>
          <path d="M16 3.6 18.2 12h-4.4L16 3.6Z" fill="#ffe7a8" />
          <path d="M13.4 12h5.2l1.2 11.6c.1 1.4-1 2.6-2.4 2.6h-2.8c-1.4 0-2.5-1.2-2.4-2.6L13.4 12Z" fill="#f0c35a" />
          <path d="M11.2 13.4h9.6" stroke="#fff4cc" strokeWidth="1.6" />
          <path d="M16 15.2v8.4" stroke="#8a5a18" strokeWidth="1.2" />
          <circle cx="16" cy="27.2" r="1.5" fill="#ffd36a" />
        </Svg>
      )
    case 'hidden':
      return (
        <Svg>
          <path d="M16 3.8 18.1 12.2 26.6 10.4 20.4 16 26.6 21.6 18.1 19.8 16 28.2 13.9 19.8 5.4 21.6 11.6 16 5.4 10.4 13.9 12.2Z" fill="#d7dde8" />
          <path d="M16 8.2 17.2 13.4 22.4 12.4 18.6 16 22.4 19.6 17.2 18.6 16 23.8 14.8 18.6 9.6 19.6 13.4 16 9.6 12.4 14.8 13.4Z" fill="#7dd3fc" />
          <circle cx="16" cy="16" r="1.6" fill="#fff" />
        </Svg>
      )
    case 'martial':
      return (
        <Svg>
          <path d="M8.2 6.4h13.2c1.2 0 2.2 1 2.2 2.2v16.2c0 .8-.8 1.3-1.5 1l-6.1-2.4-6.1 2.4c-.7.3-1.5-.2-1.5-1V8.6c0-1.2 1-2.2 2.2-2.2Z" fill="#c9a45a" />
          <path d="M10.2 8.4h11.2v13.2l-5.4-2.1-5.8 2.2V8.4Z" fill="#f4ead4" />
          <path d="M12.2 12.2h7.6M12.2 15.4h7.6M12.2 18.6h5.2" stroke="#8a6232" strokeWidth="1.3" />
        </Svg>
      )
    case 'enhance':
      return (
        <Svg>
          <path d="M7.4 22.8h17.2v3.2H7.4z" fill="#8a6232" />
          <path d="M10.2 18.6h11.6l1.4 4.2H8.8l1.4-4.2Z" fill="#c9a45a" />
          <path d="M18.8 6.2 25 12.4l-2.2 2.2-6.2-6.2 2.2-2.2Z" fill="#d7dde8" />
          <path d="M16.2 8.8 9.4 15.6l2.4 2.4 6.8-6.8-2.4-2.4Z" fill="#f0d48a" />
          <path d="M8.6 16.8 6.8 18.6l2.6 2.6 1.8-1.8-2.6-2.6Z" fill="#8a6232" />
        </Svg>
      )
    case 'pet':
      return (
        <Svg>
          <ellipse cx="16" cy="20" rx="9" ry="7" fill="#d8c8a0" />
          <circle cx="16" cy="12" r="6.2" fill="#efe6d2" />
          <circle cx="13.6" cy="11.4" r="1.1" fill="#2a2418" />
          <circle cx="18.4" cy="11.4" r="1.1" fill="#2a2418" />
          <path d="M10 8.2 8 4.8l4 2.2M22 8.2 24 4.8l-4 2.2" fill="#c9a45a" />
        </Svg>
      )
    case 'events':
      return (
        <Svg>
          <rect x="7" y="6" width="18" height="20" rx="1.5" fill="#1a2628" stroke="#c9a45a" />
          <path d="M10 12h12M10 16h12M10 20h8" stroke="#d8b46a" strokeWidth="1.4" />
        </Svg>
      )
    case 'rank':
      return (
        <Svg>
          <path d="M8.4 12.2 11.6 8l4.4 3.2L20.4 8l3.2 4.2-2.2 2.2H10.6l-2.2-2.2Z" fill="#f0d48a" />
          <path d="M10.4 14.6h11.2l-1.2 8.6H11.6l-1.2-8.6Z" fill="#e0b15a" />
          <path d="M12.2 23.2h7.6v2.6h-7.6z" fill="#c9963e" />
          <circle cx="16" cy="17.8" r="2" fill="#fff4cc" />
        </Svg>
      )
  }
}

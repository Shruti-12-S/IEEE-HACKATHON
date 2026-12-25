const StudyBotMascot = ({ className = "h-16 w-16", showShadow = true, mood = "happy" }) => {
  const isThinking = mood === "thinking";
  const isExcited = mood === "excited";

  return (
    <svg
      viewBox="0 0 180 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none overflow-visible ${isExcited ? "animate-bot-excited" : ""} ${className}`}
      aria-hidden="true"
    >
      {/* Soft grounded shadow */}
      {showShadow && (
        <ellipse
          cx="94"
          cy="178"
          rx="42"
          ry="7"
          fill="#2A2A28"
          className="animate-bot-shadow"
        />
      )}

      <g className={isExcited ? "" : "animate-bot-float"}>
        {/* Leaf sprout antenna on top */}
        <g className={isThinking ? "animate-bounce" : "animate-leaf-sway"}>
          <path
            d="M93 48 C92 34 96 24 102 18"
            stroke="#2A2A28"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M100 21 C106 8 124 4 134 10 C128 24 114 29 100 21 Z"
            fill={isExcited ? "#F5E01A" : "#8BD35F"}
            stroke="#2A2A28"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <path
            d="M104 19 C112 16 120 13 128 11"
            stroke="#2A2A28"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.55"
          />
        </g>

        {/* Waving left arm */}
        <g className={isThinking ? "" : "animate-bot-wave"}>
          <path
            d="M62 128 C44 128 32 114 28 96"
            stroke="#2A2A28"
            strokeWidth="20"
            strokeLinecap="round"
          />
          <path
            d="M62 128 C44 128 32 114 28 96"
            stroke="#FFFFFF"
            strokeWidth="10.5"
            strokeLinecap="round"
          />
          <circle
            cx="26"
            cy="90"
            r="9"
            fill="#FFFFFF"
            stroke="#2A2A28"
            strokeWidth="4.8"
          />
        </g>

        {/* Resting right arm */}
        <g>
          <path
            d="M126 128 C144 128 152 138 152 150"
            stroke="#2A2A28"
            strokeWidth="20"
            strokeLinecap="round"
          />
          <path
            d="M126 128 C144 128 152 138 152 150"
            stroke="#FFFFFF"
            strokeWidth="10.5"
            strokeLinecap="round"
          />
          <circle
            cx="151"
            cy="153"
            r="8.5"
            fill="#FFFFFF"
            stroke="#2A2A28"
            strokeWidth="4.8"
          />
        </g>

        {/* Feet */}
        <ellipse
          cx="76"
          cy="163"
          rx="12"
          ry="9"
          fill="#FFFFFF"
          stroke="#2A2A28"
          strokeWidth="5"
        />
        <ellipse
          cx="112"
          cy="163"
          rx="12"
          ry="9"
          fill="#FFFFFF"
          stroke="#2A2A28"
          strokeWidth="5"
        />

        {/* Body */}
        <rect
          x="57"
          y="112"
          width="74"
          height="52"
          rx="26"
          fill="#FFFFFF"
          stroke="#2A2A28"
          strokeWidth="5.5"
        />

        {/* Two green chest bubble dots */}
        <circle cx="101" cy="133" r="7.5" fill="#8BD35F" stroke="#2A2A28" strokeWidth="3.5" />
        <circle cx="114" cy="127" r="4.5" fill="#8BD35F" stroke="#2A2A28" strokeWidth="3" />

        {/* Headphone ear cups */}
        <rect
          x="24"
          y="66"
          width="22"
          height="36"
          rx="11"
          fill={isThinking ? "#6EC1FF" : "#8BD35F"}
          stroke="#2A2A28"
          strokeWidth="5.5"
        />
        <rect
          x="142"
          y="66"
          width="22"
          height="36"
          rx="11"
          fill={isThinking ? "#6EC1FF" : "#8BD35F"}
          stroke="#2A2A28"
          strokeWidth="5.5"
        />

        {/* Outer white rounded head */}
        <rect
          x="38"
          y="46"
          width="112"
          height="76"
          rx="32"
          fill="#FFFFFF"
          stroke="#2A2A28"
          strokeWidth="6"
        />

        {/* Inner dark screen visor */}
        <rect
          x="51"
          y="59"
          width="86"
          height="50"
          rx="20"
          fill="#2A2A28"
        />

        {/* Expression faces by mood */}
        {isThinking ? (
          <>
            <circle cx="74" cy="83" r="5" fill="#6EC1FF" className="animate-pulse" />
            <circle cx="94" cy="83" r="5" fill="#F5E01A" className="animate-pulse" />
            <circle cx="114" cy="83" r="5" fill="#8BD35F" className="animate-pulse" />
          </>
        ) : isExcited ? (
          <>
            {/* Sparkling yellow star eyes */}
            <path d="M74 71 L76.5 77.5 L83 80 L76.5 82.5 L74 89 L71.5 82.5 L65 80 L71.5 77.5 Z" fill="#F5E01A" />
            <path d="M114 71 L116.5 77.5 L123 80 L116.5 82.5 L114 89 L111.5 82.5 L105 80 L111.5 77.5 Z" fill="#F5E01A" />
            {/* Big joyful grin */}
            <path d="M82 90 C86 102 102 102 106 90 Z" fill="#8BD35F" />
          </>
        ) : (
          <>
            {/* Happy green eyes (^ ^) */}
            <path
              d="M67 82 C70 74 79 74 82 82"
              stroke="#8BD35F"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M106 82 C109 74 118 74 121 82"
              stroke="#8BD35F"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
            {/* Cute green smile */}
            <path
              d="M84 91 C89 98 99 98 104 91"
              stroke="#8BD35F"
              strokeWidth="4.6"
              strokeLinecap="round"
              fill="none"
            />
          </>
        )}

        {/* Rosy coral cheeks */}
        <circle cx="65" cy="91" r="5.5" fill="#FF7A5C" />
        <circle cx="123" cy="91" r="5.5" fill="#FF7A5C" />

        {/* Excited sparkles around head */}
        {isExcited && (
          <>
            <path d="M148 34 L151 41 L158 44 L151 47 L148 54 L145 47 L138 44 L145 41 Z" fill="#F5E01A" stroke="#2A2A28" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M34 38 L36 43 L41 45 L36 47 L34 52 L32 47 L27 45 L32 43 Z" fill="#E8C4FF" stroke="#2A2A28" strokeWidth="2" strokeLinejoin="round" />
          </>
        )}
      </g>
    </svg>
  );
};

export default StudyBotMascot;

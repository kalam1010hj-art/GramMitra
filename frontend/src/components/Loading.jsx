import { useEffect, useId, useState } from "react";
import styles from "../modules/Loading.module.css";

const defaultMessages = [
  "Waking up the village...",
  "Checking the village records...",
  "This is taking a little longer than usual...",
];

const stars = [
  [24, 42, 1.4], [63, 73, 1], [90, 28, 1.2], [117, 102, 1.1],
  [135, 49, 1.7], [156, 19, 1], [177, 74, 1.2], [195, 122, 1.4],
  [213, 33, 1.1], [240, 53, 2], [271, 21, 1.2], [287, 109, 1],
  [301, 68, 1.2], [329, 95, 1.7], [341, 29, 1], [377, 18, 1.4],
  [396, 113, 1.3], [414, 74, 1.1], [448, 33, 1.8], [471, 96, 1.2],
  [492, 56, 1.1], [521, 24, 1.2], [546, 82, 2], [570, 112, 1],
  [591, 43, 1.4], [615, 65, 1], [638, 29, 1.2], [660, 98, 1.5],
  [682, 51, 1.1], [704, 77, 1.3], [280, 45, 1.2], [60, 111, 1.4],
];

function VillageScene() {
  const id = useId();
  const fill = name => `url(#${id}-${name})`;

  return (
    <svg className={styles.scene} viewBox="0 0 720 290" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-day`} x2="0" y2="1">
          <stop stopColor="#579cc8" />
          <stop offset=".65" stopColor="#b1dce2" />
          <stop offset="1" stopColor="#fff0c9" />
        </linearGradient>
        <linearGradient id={`${id}-twilight`} x2="0" y2="1">
          <stop stopColor="#51476d" />
          <stop offset=".58" stopColor="#ad6d83" />
          <stop offset="1" stopColor="#f9af73" />
        </linearGradient>
        <linearGradient id={`${id}-night`} x2="0" y2="1">
          <stop stopColor="#0c1831" />
          <stop offset=".55" stopColor="#213857" />
          <stop offset="1" stopColor="#465b76" />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset=".15" stopColor="#ffda87" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffdc8c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-moon`}>
          <stop offset=".1" stopColor="#dceeff" stopOpacity=".4" />
          <stop offset="1" stopColor="#c3dfff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-field`} x2="0" y2="1">
          <stop stopColor="#9eaf71" />
          <stop offset="1" stopColor="#587a51" />
        </linearGradient>
      </defs>

      <rect width="720" height="290" fill={fill("day")} />
      <rect className={styles.twilight} width="720" height="290" fill={fill("twilight")} />
      <rect className={styles.night} width="720" height="290" fill={fill("night")} />

      <g className={styles.stars} fill="#f4f2e6">
        {stars.map(([x, y, radius], index) => (
          <circle key={x} cx={x} cy={y} r={radius}
            className={index % 5 === 0 ? styles.twinkle : undefined}
            style={{ opacity: .45 + (index % 4) * .16, animationDelay: `${-(index % 7) * .41}s` }} />
        ))}
        <path d="M316 41v10m-5-5h10m213 14v8m-4-4h8" fill="none" stroke="#f7ebce" strokeWidth="1.1" />
      </g>

      <g className={styles.sun}>
        <circle r="66" fill={fill("sun")} />
        <circle r="20" fill="#fff1bc" />
        <circle r="19" fill="none" stroke="#fff9dd" strokeOpacity=".75" />
      </g>
      <g className={styles.moon}>
        <circle r="46" fill={fill("moon")} />
        <circle r="15" fill="#8d9cb3" />
        <path d="M-4-14.5A15 15 0 1 1-4 14.5C4 8 6-7-4-14.5Z" fill="#fff2d7" />
        <circle cx="8" cy="-3" r="3.1" fill="#d8ccba" opacity=".52" />
        <circle cx="5" cy="7" r="2" fill="#d8ccba" opacity=".52" />
      </g>

      <g className={styles.clouds} fill="#fffcf2">
        <path d="M38 91c6-8 14-11 23-8 7-13 23-17 33-5 10-4 23 1 27 10l22 3H38Z" />
        <path d="M484 117c10-9 22-11 32-7 5-10 19-13 28-4 13-5 25 0 29 8l18 3H484Z" />
        <path d="M613 60c15-6 22-18 37-9 12-3 25 2 32 9h-69Z" />
      </g>

      <g className={styles.land}>
        <path d="M0 179c54-14 89-66 137-66 42 0 70 61 115 55 51-6 74-47 111-44 28 3 55 38 81 37 52-1 86-66 132-63 49 3 74 64 144 58v134H0Z" fill="#7595a3" />
        <path d="M0 184c81-1 128-32 196-36 58-3 91 36 149 28 55-8 84-29 123-28 58 0 93 31 142 26 41-4 68-13 110-28v144H0Z" fill="#6c9589" />
        <path d="M0 211c94-42 187-6 286-20 97-13 216-10 434 15v84H0Z" fill={fill("field")} />
        <path d="M0 235c95-36 207-18 330-32 144-16 253-1 390 14v73H0Z" fill="#78965c" />
        <path d="M0 261c95-35 200-30 293-35s226-46 427-7v71H0Z" fill="#60875e" />
        <path d="M362 290c115-35 144-54 172-61 26-6 68-13 106-9-65 0-119 22-186 70Z" fill="#c4ad78" />
        <path d="M0 278c85-24 190-32 285-35m-229 47c79-19 154-26 229-30m-118 30c51-9 99-12 161-16m190 7c82-26 139-38 202-37m-117 46c39-12 83-22 117-23" fill="none" stroke="#9cb280" strokeWidth="2.5" strokeOpacity=".66" />

        <g fill="#345c4f">
          <path d="M56 231h5v-29h-5Zm-14-23c-6-9 1-17 8-19-1-8 8-14 15-11 8 2 9 8 8 13 12 4 13 18 1 22-9 4-17-2-21-4-5 2-9 1-11-1Z" />
          <path d="M661 218h5l-3-38h-4Zm1-36c-12-21-32-15-35-7 12-4 20-1 25 6-14-5-23 3-24 13 7-7 15-9 25-8-7 6-7 12-6 19 5-9 9-14 15-18 9 6 13 10 16 19 2-9 0-16-7-21 9 0 16 4 22 11 0-12-10-22-25-16 7-7 15-9 24-7-7-8-22-7-30 9Z" />
        </g>

        <g>
          <path d="M135 193h56v30h-56Z" fill="#d3ac82" />
          <path d="M177 193h14v30h-14Z" fill="#b58662" />
          <path d="m128 195 27-23h16l28 23Z" fill="#a3604d" />
          <path d="M153 223v-17h10v17Z" fill="#60534b" />
          <path d="M257 203h84v36h-84Z" fill="#e9c194" />
          <path d="M323 203h18v36h-18Z" fill="#ba8a63" />
          <path d="m248 206 38-29h24l40 29Z" fill="#9f5849" />
          <path d="m248 206 38-29h24l-39 29Z" fill="#b77256" />
          <path d="M285 239v-20a6 6 0 0 1 12 0v20Z" fill="#644e46" />
          <path d="M533 188h64v40h-64Z" fill="#dec095" />
          <path d="M583 188h14v40h-14Z" fill="#b58a66" />
          <path d="m523 192 30-25h24l30 25Z" fill="#965549" />
          <path d="M550 228v-18h11v18Z" fill="#675346" />
          <path d="M173 202h8v8h-8Zm132 12h11v10h-11Zm263-13h9v9h-9Z" fill="#538684" />
        </g>
      </g>
      <path className={styles.windows} d="M173 202h8v8h-8Zm132 12h11v10h-11Zm263-13h9v9h-9Z" fill="#ffd68a" />
    </svg>
  );
}

export default function Loading({ message, messages = defaultMessages, compact = false }) {
  const [index, setIndex] = useState(0);
  const currentMessage = message || messages[index % (messages.length || 1)] || "Loading…";

  useEffect(() => {
    if (message || messages.length <= 1) return;
    const interval = setInterval(() => {
      setIndex(previous => (previous + 1) % messages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [message, messages]);

  return (
    <div className={compact ? `${styles.loading} ${styles.compact}` : styles.loading} role="status">
      <VillageScene />
      <p className={styles.message}>{currentMessage}</p>
    </div>
  );
}

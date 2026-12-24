(() => {
  'use strict';

  const STATE_LABELS = {
    idle: 'Siaga',
    wave: 'Menyapa',
    listening: 'Menyimak',
    thinking: 'Memeriksa berkas',
    speaking: 'Menjawab',
    alert: 'Perhatian',
  };

  const DEFAULT_CAPTIONS = {
    idle: 'Posko Samarinda siap. Pilih topik atau ketik kode tiket di bawah.',
    wave: 'Halo, saya Sari di Meja Bantu ULIN. Ada laporan yang ingin dicek?',
    listening: 'Saya menyimak catatan atau pertanyaan Anda.',
    thinking: 'Sebentar, saya membuka berkas tiket ULIN Samarinda.',
    speaking: 'Berikut rangkuman terbaru dari catatan posko ULIN.',
    alert: 'Ada catatan prioritas atau stok posko yang perlu segera dicek.',
  };

  const MOUTH_PATHS = {
    idle: 'M 147 95 Q 154 99 161 95',
    happy: 'M 145 93 Q 154 103 163 93 Q 154 97 145 93 Z',
    talk1: 'M 148 94 Q 154 97 160 94 Q 154 101 148 94 Z',
    talk2: 'M 147 93 Q 154 96 161 93 Q 154 104 147 93 Z',
    talk3: 'M 149 94 Q 154 97 159 94 Q 154 100 149 94 Z',
    think: 'M 149 96 Q 154 94 159 96',
    alert: 'M 147 98 Q 154 93 161 98',
  };

  // Default Nano Banana editorial matte cel-shaded sprites (single source of truth for stage & mini FAB).
  let customSprites = {
    idle: 'images/mascot/sari-idle.png?v=1',
    wave: 'images/mascot/sari-wave.png?v=1',
    thinking: 'images/mascot/sari-thinking.png?v=1',
    speaking: 'images/mascot/sari-speaking.png?v=1',
    alert: 'images/mascot/sari-alert.png?v=1',
    mini: 'images/mascot/sari-mini.png?v=1',
  };

  function buildStageSvg() {
    return `
      <svg id="av-svg" viewBox="0 0 320 198" class="av-svg" role="img" aria-label="Ilustrasi Sari petugas Meja Bantu ULIN Kota Samarinda">
        <!-- Editorial Posko Backdrop (theme-aware via CSS classes, zero sci-fi glow/radar) -->
        <rect class="av-bg-paper" width="320" height="198"/>

        <!-- Vertical Kayu Ulin Wall Planks -->
        <g class="av-bg-plank" aria-hidden="true">
          <rect x="0" y="0" width="44" height="198" opacity="0.45"/>
          <rect x="274" y="0" width="46" height="198" opacity="0.45"/>
          <line x1="44" y1="0" x2="44" y2="198" stroke-width="1"/>
          <line x1="274" y1="0" x2="274" y2="198" stroke-width="1"/>
          <line x1="18" y1="0" x2="18" y2="198" stroke-width="0.7" opacity="0.45"/>
          <line x1="298" y1="0" x2="298" y2="198" stroke-width="0.7" opacity="0.45"/>
        </g>

        <!-- Framed Posko Window with Subtle Mahakam Bridge Arch Silhouette -->
        <g class="av-bg-window" aria-hidden="true">
          <rect class="av-window-mat" x="58" y="12" width="202" height="142" rx="8" stroke-width="1.2"/>
          <path class="av-bg-bridge" d="M58 122 L88 122 Q112 88 136 122 Q160 80 184 122 Q208 88 232 122 L260 122 L260 154 L58 154 Z" opacity="0.22"/>
          <path class="av-bg-bridge" d="M58 122 L260 122" fill="none" stroke-width="1.2" opacity="0.3"/>
          <line x1="58" y1="126" x2="260" y2="126" stroke-width="0.7" opacity="0.22"/>
        </g>

        <!-- Minimal Dayak Kaluk Corner Line Motifs -->
        <g class="av-bg-motif" fill="none" stroke-width="1.3" stroke-linecap="round" opacity="0.38" aria-hidden="true">
          <path d="M12 20 C24 20 28 30 22 36 C18 40 12 36 14 31"/>
          <path d="M308 20 C296 20 292 30 298 36 C302 40 308 36 306 31"/>
          <path d="M12 162 L24 150 L36 162 L24 174 Z"/>
          <path d="M284 162 L296 150 L308 162 L296 174 Z"/>
        </g>

        <!-- Archival Desk Sill -->
        <rect class="av-desk-sill" x="0" y="168" width="320" height="30" opacity="0.55"/>
        <line class="av-desk-line" x1="0" y1="168" x2="320" y2="168" stroke-width="1.2" opacity="0.45"/>

        <!-- Hand-Inked Cel-Shaded Character Rig: Sari (Kayu Ulin & Sarung Samarinda) -->
        <g id="av-root">
          <!-- Back Hair Volume (Deep Kayu Ulin Heartwood) -->
          <g id="av-hair-back">
            <!-- Back Hair Silhouette Rim (subtle visibility helper in dark & AAA modes) -->
            <path class="av-rim-stroke" d="M111 66 C100 94 98 128 112 150 C121 155 130 152 135 148 L184 148 C196 146 205 136 208 120 C212 96 208 70 198 54 C188 38 170 30 152 30 C131 30 116 44 111 66 Z"
                  fill="#24140B" stroke="#2B180E" stroke-width="1.7" stroke-linejoin="round"/>
            <!-- Hard Cel Shadow Layer (Back Hair Inner) -->
            <path d="M114 96 C108 118 111 138 120 149 L190 147 C198 139 203 125 203 108 C184 118 136 122 114 96 Z"
                  fill="#150B06"/>
            <!-- Subtle Tapered Outer Strands -->
            <path d="M107 110 C102 126 104 139 110 146" fill="none" stroke="#2B180E" stroke-width="1.6" stroke-linecap="round"/>
            <path d="M204 102 C209 118 206 132 200 140" fill="none" stroke="#2B180E" stroke-width="1.6" stroke-linecap="round"/>
          </g>

          <!-- Left Arm (Viewer Left - Far Shoulder, slightly foreshortened 3/4) -->
          <g id="av-arm-l">
            <path d="M116 134 C104 142 98 162 98 198 L124 198 C124 176 126 156 131 142 Z"
                  fill="#FAF5E8" stroke="#2B180E" stroke-width="1.6" stroke-linejoin="round"/>
            <path d="M114 142 C106 156 103 176 103 198 L122 198 C122 178 123 158 126 144 Z"
                  fill="#E4D6BE"/>
            <!-- Sleeve Cuff Accent -->
            <path d="M98 184 L124 184 L124 198 L98 198 Z" fill="#3B2314" stroke="#2B180E" stroke-width="1.4"/>
          </g>

          <!-- Torso (3/4 Civic Responder Field Vest + Sarung Samarinda Trim) -->
          <g id="av-torso">
            <!-- Warm Ivory Collared Shirt Base -->
            <path d="M118 134 C126 121 142 117 156 117 C173 117 190 123 199 136 L208 198 L112 198 Z"
                  fill="#FAF5E8" stroke="#2B180E" stroke-width="1.65" stroke-linejoin="round"/>
            <!-- Shirt Cel Shadow Under Collar -->
            <path d="M133 121 L156 146 L176 121 L168 119 L156 135 L143 119 Z" fill="#DDD0B6"/>

            <!-- Crisp Shirt Collar Points -->
            <path d="M138 116 L151 136 L133 130 Z" fill="#FAF5E8" stroke="#2B180E" stroke-width="1.3" stroke-linejoin="round"/>
            <path d="M174 116 L159 137 L180 129 Z" fill="#FAF5E8" stroke="#2B180E" stroke-width="1.3" stroke-linejoin="round"/>

            <!-- Sarung Samarinda (Tajong) Geometric Neckerchief Scarf -->
            <g id="av-scarf">
              <path d="M141 124 L156 154 L172 124 L165 120 L156 134 L147 120 Z"
                    fill="#7A1F24" stroke="#2B180E" stroke-width="1.4" stroke-linejoin="round"/>
              <!-- Geometric Tenun Plaid & Gold Tumpal Stripes -->
              <path d="M146 126 L167 126 M149 133 L164 133 M152 140 L161 140"
                    stroke="#C98A2E" stroke-width="1.5" fill="none"/>
              <path d="M156 132 L156 152" stroke="#2B1A10" stroke-width="1.6"/>
              <path d="M156 137 L161 142 L156 147 L151 142 Z" fill="#EFE3C8" stroke="#2B180E" stroke-width="0.9"/>
              <circle cx="156" cy="142" r="1.4" fill="#C98A2E"/>
            </g>

            <!-- Structured ULIN Ironwood Field Vest (Left Panel - Viewer Left) -->
            <path d="M117 134 L138 126 L149 162 L149 198 L111 198 Z"
                  fill="#3F2617" stroke="#2B180E" stroke-width="1.65" stroke-linejoin="round"/>
            <path d="M117 134 L126 132 L128 198 L111 198 Z" fill="#2A180E"/>
            <!-- Vest Right Panel (Viewer Right - Near Side) -->
            <path d="M198 135 L176 125 L164 162 L164 198 L209 198 Z"
                  fill="#3F2617" stroke="#2B180E" stroke-width="1.65" stroke-linejoin="round"/>
            <path d="M198 135 L188 130 L185 198 L209 198 Z" fill="#2A180E" opacity="0.72"/>

            <!-- Subtle Center Shirt Button Placket -->
            <rect x="149" y="158" width="15" height="40" fill="#EFE3C8" stroke="#2B180E" stroke-width="1.1"/>
            <circle cx="156.5" cy="168" r="1.5" fill="#6E421B"/>
            <circle cx="156.5" cy="182" r="1.5" fill="#6E421B"/>

            <!-- Shoulder Straps with Brass Snaps -->
            <path d="M123 128 L138 123 L140 130 L125 135 Z" fill="#6E421B" stroke="#2B180E" stroke-width="1.1"/>
            <path d="M175 123 L191 129 L188 136 L173 130 Z" fill="#6E421B" stroke="#2B180E" stroke-width="1.1"/>
            <circle cx="136" cy="127" r="1.6" fill="#D4942A"/>
            <circle cx="177" cy="127" r="1.6" fill="#D4942A"/>

            <!-- Sarung Samarinda Vest Trim Strip along Lapel -->
            <line x1="146" y1="158" x2="146" y2="198" stroke="#C98A2E" stroke-width="2"/>
            <line x1="167" y1="158" x2="167" y2="198" stroke="#C98A2E" stroke-width="2"/>

            <!-- Pocket Flap & Carved Kayu Ulin Tameng ID Badge (Left Chest / Viewer Right) -->
            <path d="M171 168 L194 168 L194 176 L182.5 180 L171 176 Z" fill="#4D2F1C" stroke="#2B180E" stroke-width="1.15" stroke-linejoin="round"/>
            <g transform="translate(173, 146)">
              <rect width="20" height="22" rx="3" fill="#FAF5E8" stroke="#2B180E" stroke-width="1.2"/>
              <rect x="2" y="2" width="16" height="4" rx="1" fill="#7A1F24"/>
              <!-- Tiny ULIN Shield Emblem -->
              <path d="M6.5 9 H9 V14 L7.7 15.6 L6.5 14 Z M11 9 H13.5 V14 L12.3 15.6 L11 14 Z M9.2 13 H10.8 V15.4 L10 16.6 L9.2 15.4 Z" fill="#3B2314"/>
              <line x1="4" y1="18.5" x2="16" y2="18.5" stroke="#C98A2E" stroke-width="1.4" stroke-linecap="round"/>
            </g>

            <!-- Compact Shoulder Radio Comms Clip (HT Bahu - Viewer Left Shoulder, elevated contrast) -->
            <g id="av-ht-clip" transform="translate(116, 137)">
              <rect x="0" y="0" width="14" height="21" rx="2.8" fill="#5B3B24" stroke="#1E1008" stroke-width="1.25"/>
              <rect x="1.5" y="1.5" width="11" height="3" rx="1" fill="#8C592C"/>
              <line x1="3" y1="7" x2="11" y2="7" stroke="#D4942A" stroke-width="1.15"/>
              <line x1="3" y1="10.2" x2="11" y2="10.2" stroke="#D4942A" stroke-width="1.15"/>
              <line x1="3" y1="13.4" x2="11" y2="13.4" stroke="#D4942A" stroke-width="1.15"/>
              <line x1="7" y1="-9" x2="7" y2="0" stroke="#3B2314" stroke-width="2.3" stroke-linecap="round"/>
              <circle id="av-mic-led" cx="10.2" cy="17" r="2.2" fill="#63A878" stroke="#180C06" stroke-width="0.7"/>
            </g>
          </g>

          <!-- Right Arm (Viewer Right - Resting/Speaking Sleeve vs Articulated Bent Wave Arm) -->
          <g id="av-arm-r">
            <!-- Resting / Speaking Downward Sleeve -->
            <g id="av-arm-r-idle">
              <path d="M196 135 C210 144 218 164 217 198 L192 198 C192 178 190 158 186 144 Z"
                    fill="#FAF5E8" stroke="#2B180E" stroke-width="1.65" stroke-linejoin="round"/>
              <path d="M196 140 C206 156 211 176 211 198 L194 198 C194 178 192 158 188 144 Z"
                    fill="#DDD0B6"/>
              <path d="M192 178 L217 178 L217 198 L192 198 Z" fill="#3B2314" stroke="#2B180E" stroke-width="1.4"/>
            </g>
            <!-- Articulated L-Bent Waving Arm (shown only in wave state) -->
            <g id="av-arm-r-wave" opacity="0">
              <!-- Bent sleeve curving out from shoulder to raised elbow/forearm -->
              <path d="M195 136 Q216 144 221 164 L232 130 L214 126 L205 151 Q200 144 193 142 Z"
                    fill="#FAF5E8" stroke="#2B180E" stroke-width="1.6" stroke-linejoin="round"/>
              <path d="M198 140 Q212 146 217 161 L224 129 L215 127 L207 151 Z" fill="#DDD0B6"/>
              <!-- Espresso Wrist Cuff -->
              <path d="M214 124 L233 128 L231 135 L212 131 Z" fill="#3B2314" stroke="#2B180E" stroke-width="1.3" stroke-linejoin="round"/>
              <!-- Open Friendly Waving Hand -->
              <path d="M216 124 C213 114 215 104 219 104 C221 104 222 108 221 113 C223 105 227 104 229 107 C230 110 229 113 228 115 C231 108 235 108 236 112 C236 117 234 124 229 127 Z"
                    fill="#EFC4A0" stroke="#2B180E" stroke-width="1.45" stroke-linejoin="round"/>
              <path d="M215 121 C211 119 208 116 209 113 C211 111 215 114 217 118 Z"
                    fill="#EFC4A0" stroke="#2B180E" stroke-width="1.35" stroke-linejoin="round"/>
            </g>
            <!-- Posko Clipboard Prop (shown when thinking, positioned cleanly above chest) -->
            <g id="av-clipboard" opacity="0" transform="translate(184, 122) rotate(-8)">
              <rect width="30" height="38" rx="3" fill="#6E421B" stroke="#2B180E" stroke-width="1.4"/>
              <rect x="4" y="5" width="22" height="29" rx="1.5" fill="#FAF5E8" stroke="#2B180E" stroke-width="0.9"/>
              <rect x="9" y="-2" width="12" height="6" rx="1.5" fill="#C98A2E" stroke="#2B180E" stroke-width="1"/>
              <line x1="7" y1="12" x2="23" y2="12" stroke="#3B2314" stroke-width="1.4"/>
              <line x1="7" y1="18" x2="21" y2="18" stroke="#9C7A5B" stroke-width="1.2"/>
              <line x1="7" y1="24" x2="22" y2="24" stroke="#9C7A5B" stroke-width="1.2"/>
              <line x1="7" y1="29" x2="17" y2="29" stroke="#7A1F24" stroke-width="1.4"/>
            </g>
          </g>

          <!-- Neck with Hard Cel Chin Shadow -->
          <path d="M148 106 L168 106 L170 129 C163 135 152 135 146 128 Z"
                fill="#EFC4A0" stroke="#2B180E" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M148 106 L168 106 L168 117 Q157 124 147 115 Z" fill="#CE9975"/>

          <!-- Head Bone (3/4 Editorial Anime Silhouette, Pivot at Base of Neck) -->
          <g id="av-head">
            <!-- Viewer's Right Ear (Near Side) -->
            <path d="M192 75 C199 72 201 81 198 88 C196 92 192 93 189 90 Z"
                  fill="#EFC4A0" stroke="#2B180E" stroke-width="1.5" stroke-linejoin="round"/>
            <path d="M193 79 C196 79 196 84 193 87" fill="none" stroke="#B9825E" stroke-width="1.1" stroke-linecap="round"/>

            <!-- 3/4 Anime Face Shape (Gentle Asymmetry) -->
            <path d="M126 62 C125 46 140 38 158 38 C178 38 193 50 193 71 C193 86 184 99 170 106 C163 110 156 111 151 110 C140 106 130 96 126 83 C124 76 125 69 126 62 Z"
                  fill="#EFC4A0" stroke="#2B180E" stroke-width="1.65" stroke-linejoin="round"/>

            <!-- Matte Hard Cel Shadows on Face (Bangs Shadow + Side Cheek Plane) -->
            <path d="M126 63 C134 55 152 50 170 53 C181 55 188 61 192 67 C189 48 175 39 158 39 C140 39 126 48 126 63 Z"
                  fill="#D39D77"/>
            <path d="M187 72 C188 86 180 99 167 106 C175 100 183 89 183 74 Z" fill="#D39D77" opacity="0.72"/>

            <!-- Subtle Warm Matte Blush (no glossy ovals) -->
            <ellipse cx="137" cy="88" rx="6.5" ry="3.2" fill="#D9856E" opacity="0.26"/>
            <ellipse cx="177" cy="88" rx="7.2" ry="3.4" fill="#D9856E" opacity="0.24"/>

            <!-- Delicate 3/4 Anime Nose Line + Tiny Shadow Wedge -->
            <path d="M153 77 L151 84 L154.5 85.2" fill="none" stroke="#9E6A49" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M151.5 84.5 L154.8 85.4 L153.5 87.2 Z" fill="#CE9975" opacity="0.7"/>

            <!-- Eyebrows (Expressive Warm Ironwood, clearly visible below lifted bangs) -->
            <path id="av-brow-l" d="M132 63 Q139 59 147 62" fill="none" stroke="#4B2B17" stroke-width="2.1" stroke-linecap="round"/>
            <path id="av-brow-r" d="M164 62 Q173 59 182 63" fill="none" stroke="#4B2B17" stroke-width="2.1" stroke-linecap="round"/>

            <!-- Anime Eyes Group (Open - 3/4 perspective: left slightly narrower) -->
            <g id="av-eyes-open">
              <!-- Viewer's Left Eye -->
              <path d="M132 74 C134 68 144 68 146.5 74 C146 79 142 81.5 138.5 81.5 C135 81.5 132.5 79 132 74 Z"
                    fill="#FFFDF7" stroke="#2B180E" stroke-width="1.15" stroke-linejoin="round"/>
              <!-- Sclera Upper Shadow -->
              <path d="M132.4 73.5 C134.5 68.8 143.8 68.8 146.1 73.5 L145.6 74.8 C142 71.8 136 71.8 132.8 74.8 Z" fill="#DFD3C1"/>
              <!-- Viewer's Right Eye -->
              <path d="M164.5 74 C167 67.5 179 67.5 182 74 C181.2 79.5 177.2 82 173 82 C168.8 82 165.4 79.5 164.5 74 Z"
                    fill="#FFFDF7" stroke="#2B180E" stroke-width="1.15" stroke-linejoin="round"/>
              <path d="M165 73.5 C167.5 68.5 178.5 68.5 181.5 73.5 L180.9 75 C177 71.8 169 71.8 165.6 75 Z" fill="#DFD3C1"/>

              <!-- Irises & Pupils (Cursor Tracking Bone) -->
              <g id="av-pupils">
                <!-- Left Iris (Kayu Ulin Amber-Brown Layered Cel) -->
                <ellipse cx="139.5" cy="75.2" rx="4.7" ry="5.5" fill="#4A2713" stroke="#2B180E" stroke-width="0.9"/>
                <path d="M135.4 76.2 C136 79.2 138 80.3 139.5 80.3 C141 80.3 143 79.2 143.6 76.2 C141.6 77.6 137.4 77.6 135.4 76.2 Z" fill="#B87333"/>
                <ellipse cx="139.5" cy="75.3" rx="2.1" ry="2.6" fill="#1D0F07"/>
                <circle cx="141.2" cy="72.7" r="1.4" fill="#FFFDF7"/>
                <circle cx="137.8" cy="77.8" r="0.7" fill="#EFE3C8"/>

                <!-- Right Iris -->
                <ellipse cx="173.2" cy="75.3" rx="5.2" ry="5.8" fill="#4A2713" stroke="#2B180E" stroke-width="0.9"/>
                <path d="M168.7 76.4 C169.4 79.7 171.6 80.8 173.2 80.8 C174.9 80.8 177.1 79.7 177.8 76.4 C175.6 77.9 170.8 77.9 168.7 76.4 Z" fill="#B87333"/>
                <ellipse cx="173.2" cy="75.4" rx="2.3" ry="2.8" fill="#1D0F07"/>
                <circle cx="175.1" cy="72.6" r="1.5" fill="#FFFDF7"/>
                <circle cx="171.2" cy="78" r="0.75" fill="#EFE3C8"/>
              </g>

              <!-- Crisp Upper Eyelash Anchors & Eyelid Crease -->
              <path d="M130.5 73.2 C133.5 66.8 144 66.6 147.8 72.5" fill="none" stroke="#1F1109" stroke-width="2.7" stroke-linecap="round"/>
              <path d="M163.2 72.8 C166.5 66.2 179.2 66.2 183.4 73.2" fill="none" stroke="#1F1109" stroke-width="2.8" stroke-linecap="round"/>
              <path d="M133 67.2 Q139.5 64.8 145 66.6" fill="none" stroke="#9E6A49" stroke-width="0.9" stroke-linecap="round"/>
              <path d="M166.5 66.8 Q173 64.5 180.5 67.2" fill="none" stroke="#9E6A49" stroke-width="0.9" stroke-linecap="round"/>
            </g>

            <!-- Eyelids (Blink) -->
            <g id="av-lids" opacity="0">
              <path d="M131 74.5 Q139 79.5 147 74.5" fill="none" stroke="#24140B" stroke-width="2.5" stroke-linecap="round"/>
              <path d="M164 74.5 Q173 80 182.5 74.5" fill="none" stroke="#24140B" stroke-width="2.6" stroke-linecap="round"/>
            </g>

            <!-- Happy Eyes (Wave) -->
            <g id="av-eyes-happy" opacity="0">
              <path d="M132 76 Q139 68 146 76" fill="none" stroke="#24140B" stroke-width="2.7" stroke-linecap="round"/>
              <path d="M165 76 Q173 67.5 181 76" fill="none" stroke="#24140B" stroke-width="2.8" stroke-linecap="round"/>
            </g>

            <!-- Mouth (Lip-Sync Target) -->
            <path id="av-mouth" d="${MOUTH_PATHS.idle}" fill="none" stroke="#7A3E2A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>

            <!-- Front Hair / Layered Bangs + Kayu Ulin Enggang Hairpin (Secondary Lag, notches clear brows) -->
            <g id="av-hair-front">
              <!-- Crown Silhouette -->
              <path class="av-rim-stroke" d="M119 67 C118 42 135 28 158 28 C181 28 199 42 198 70 C197 74 195 77 192 78 C191 65 186 58 180 54 C177 58 173 60 168 58 C165 53 161 48 157 45 C154 53 149 58 144 59 C140 56 137 54 134 53 C130 60 127 67 125 76 C121 75 119 72 119 67 Z"
                    fill="#2A170D" stroke="#2B180E" stroke-width="1.6" stroke-linejoin="round"/>

              <!-- Left Side Lock (Viewer Left, tapers past cheek) -->
              <path d="M123 64 C118 80 119 98 126 112 C128 100 127 84 129 68 Z"
                    fill="#2A170D" stroke="#2B180E" stroke-width="1.4" stroke-linejoin="round"/>

              <!-- Right Side Lock (Viewer Right, framing jawline) -->
              <path d="M188 64 C193 78 193 96 184 114 C183 102 184 88 183 72 Z"
                    fill="#2A170D" stroke="#2B180E" stroke-width="1.4" stroke-linejoin="round"/>

              <!-- Single Restrained Flat Chestnut Hair Highlight Ribbon (anti-glossy cel band) -->
              <path d="M132 45 C144 38 164 38 179 44 C172 46 164 46 156 44 C147 46 139 47 132 45 Z"
                    fill="#6F4420"/>
              <path d="M140 33 C149 30 163 30 172 34" fill="none" stroke="#8C592C" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>

              <!-- Restrained Kayu Ulin Wood & Stylized Enggang Feather Hairpin -->
              <g id="av-hairpin" transform="translate(122, 48) rotate(-22)">
                <rect x="-1" y="2" width="17" height="4.5" rx="2" fill="#3B2314" stroke="#180C06" stroke-width="1"/>
                <!-- Stylized Enggang Feather Blade (Matte Ochre-Gold & Ivory Tip) -->
                <path d="M13 1 C19 -6 26 -5 28 -1 C23 1 19 4 13 4 Z" fill="#D4942A" stroke="#2B180E" stroke-width="1" stroke-linejoin="round"/>
                <path d="M22 -3 L28 -1 L23 1.5 Z" fill="#FAF5E8"/>
                <circle cx="4" cy="4.2" r="2.1" fill="#7A1F24" stroke="#2B180E" stroke-width="0.9"/>
                <circle cx="9.2" cy="4.2" r="1.6" fill="#C98A2E" stroke="#2B180E" stroke-width="0.8"/>
              </g>
            </g>
          </g>
        </g>
      </svg>`;
  }

  function renderMiniPortrait() {
    if (customSprites && customSprites.mini) {
      return `<img src="${customSprites.mini}" alt="" class="av-mini-img" draggable="false" width="42" height="42">`;
    }
    return `
      <svg viewBox="0 0 56 56" width="100%" height="100%" aria-hidden="true">
        <rect width="56" height="56" fill="#F5ECD9"/>
        <!-- Subtle Kayu Ulin Inner Frame Corner Ticks -->
        <path d="M3 10 V3 H10 M46 3 H53 V10 M53 46 V53 H46 M10 53 H3 V46" fill="none" stroke="#C98A2E" stroke-width="1.5"/>
        <!-- Back Hair -->
        <path d="M13 24 C10 34 11 45 16 51 H40 C45 45 46 34 43 24 C41 11 15 11 13 24 Z" fill="#24140B"/>
        <!-- Shirt + Vest + Sarung Samarinda Trim -->
        <path d="M12 56 C14 45 21 42 28 42 C35 42 42 45 44 56 Z" fill="#3F2617"/>
        <path d="M22 43 L28 53 L34 43 Z" fill="#FAF5E8"/>
        <path d="M24 44 L28 52 L32 44 Z" fill="#7A1F24"/>
        <line x1="25.5" y1="47" x2="30.5" y2="47" stroke="#C98A2E" stroke-width="1.2"/>
        <!-- Neck & Face -->
        <rect x="24" y="37" width="8" height="8" rx="3" fill="#CE9975"/>
        <path d="M16 25 C16 14 40 14 40 25 C40 35 34 41 27.5 41 C21 41 16 35 16 25 Z" fill="#EFC4A0" stroke="#2B180E" stroke-width="1.1"/>
        <!-- Bangs & Highlight -->
        <path d="M14 25 C14 11 42 11 42 25 C38 20 35 18 32 21 C30 17 26 17 24 21 C21 18 17 20 14 25 Z" fill="#2A170D"/>
        <path d="M19 18 Q28 14 37 18" fill="none" stroke="#6F4420" stroke-width="1.6" stroke-linecap="round"/>
        <!-- Tiny Enggang Hairpin -->
        <path d="M13 18 L20 16 L22 14 L18 19 Z" fill="#D4942A"/>
        <circle cx="15" cy="18.5" r="1.4" fill="#7A1F24"/>
        <!-- Expressive Mini Eyes -->
        <g class="av-mini-blink">
          <path d="M19.5 27 Q22 24.5 24.5 27" fill="none" stroke="#1F1109" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M31.5 27 Q34 24.5 36.5 27" fill="none" stroke="#1F1109" stroke-width="1.6" stroke-linecap="round"/>
          <circle cx="22" cy="28" r="1.7" fill="#4A2713"/>
          <circle cx="34" cy="28" r="1.7" fill="#4A2713"/>
          <circle cx="22.6" cy="27.3" r="0.6" fill="#FFFDF7"/>
          <circle cx="34.6" cy="27.3" r="0.6" fill="#FFFDF7"/>
        </g>
        <path d="M25.5 34 Q28 36 30.5 34" fill="none" stroke="#7A3E2A" stroke-width="1.3" stroke-linecap="round"/>
      </svg>`;
  }

  function buildCustomSpriteStage() {
    const keys = ['idle', 'wave', 'thinking', 'speaking', 'alert'];
    const imgs = keys
      .filter((k) => Boolean(customSprites[k]))
      .map((k) => `<img src="${customSprites[k]}" alt="Ilustrasi Sari (${STATE_LABELS[k] || k})" class="av-sprite${k === 'idle' ? ' is-active' : ''}" data-sprite="${k}" draggable="false">`)
      .join('');
    return `
      <div class="av-sprite-backdrop" aria-hidden="true">
        <svg viewBox="0 0 320 176" preserveAspectRatio="xMidYMid slice" class="av-sprite-bg-svg">
          <rect class="av-bg-paper" width="320" height="176"/>
          <g class="av-bg-plank">
            <rect x="0" y="0" width="44" height="176" opacity="0.45"/>
            <rect x="276" y="0" width="44" height="176" opacity="0.45"/>
            <line x1="44" y1="0" x2="44" y2="176" stroke-width="1"/>
            <line x1="276" y1="0" x2="276" y2="176" stroke-width="1"/>
          </g>
          <g class="av-bg-window">
            <rect class="av-window-mat" x="58" y="10" width="204" height="148" rx="8" stroke-width="1.2"/>
            <path class="av-bg-bridge" d="M58 124 L90 124 Q114 90 138 124 Q162 82 186 124 Q210 90 234 124 L262 124 L262 158 L58 158 Z" opacity="0.22"/>
            <path class="av-bg-bridge" d="M58 124 L262 124" fill="none" stroke-width="1.2" opacity="0.28"/>
          </g>
          <g class="av-bg-motif" fill="none" stroke-width="1.3" stroke-linecap="round" opacity="0.38">
            <path d="M12 20 C24 20 28 30 22 36 C18 40 12 36 14 31"/>
            <path d="M308 20 C296 20 292 30 298 36 C302 40 308 36 306 31"/>
            <path d="M12 142 L24 130 L36 142 L24 154 Z"/>
            <path d="M284 142 L296 130 L308 142 L296 154 Z"/>
          </g>
          <rect class="av-desk-sill" x="0" y="158" width="320" height="18" opacity="0.55"/>
          <line class="av-desk-line" x1="0" y1="158" x2="320" y2="158" stroke-width="1.2" opacity="0.45"/>
        </svg>
      </div>
      <div class="av-sprite-layer" id="av-sprite-layer">${imgs}</div>`;
  }

  const osReducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const rig = {
    mounted: false,
    open: false,
    compact: false,
    voiceEnabled: false,
    userReducedMotion: false,
    state: 'idle',
    rafId: null,
    startTime: performance.now(),
    pointerX: 0,
    pointerY: 0,
    curX: 0,
    curY: 0,
    hairLagX: 0,
    nextBlinkAt: performance.now() + 2800,
    blinkUntil: 0,
    speakUntil: 0,
    revertTimer: null,
    spriteTalkFrame: false,
    nextTalkSwapAt: 0,
    els: {},
  };

  function isMotionReduced() {
    return osReducedMotion
      || rig.userReducedMotion
      || document.documentElement.getAttribute('data-a11y-motion') === 'reduce';
  }

  function isDeafVisual() {
    return document.documentElement.getAttribute('data-a11y-deaf') === 'true';
  }

  function syncSpriteState(showTalkAlt = false) {
    if (!customSprites || !rig.els.stage) return;
    let activeKey = rig.state;
    if (activeKey === 'listening') activeKey = 'idle';
    if (activeKey === 'speaking' && showTalkAlt) activeKey = 'idle';
    if (!customSprites[activeKey]) activeKey = 'idle';
    rig.els.stage.querySelectorAll('.av-sprite').forEach((img) => {
      img.classList.toggle('is-active', img.getAttribute('data-sprite') === activeKey);
    });
  }

  function resetPose() {
    if (rig.els.root) rig.els.root.setAttribute('transform', 'translate(0, 0) rotate(0 160 198)');
    if (rig.els.head) rig.els.head.setAttribute('transform', 'translate(0, 0) rotate(0 158 112)');
    if (rig.els.hairBack) rig.els.hairBack.setAttribute('transform', 'translate(0, 0) rotate(0 158 60)');
    if (rig.els.hairFront) rig.els.hairFront.setAttribute('transform', 'translate(0, 0)');
    if (rig.els.pupils) rig.els.pupils.setAttribute('transform', 'translate(0, 0)');
    if (rig.els.armR) rig.els.armR.setAttribute('transform', 'rotate(0 194 142)');
    if (rig.els.armL) rig.els.armL.setAttribute('transform', 'rotate(0 120 142)');
    if (rig.els.eyesOpen) rig.els.eyesOpen.setAttribute('opacity', rig.state === 'wave' ? '0' : '1');
    if (rig.els.lids) rig.els.lids.setAttribute('opacity', '0');
    if (rig.els.eyesHappy) rig.els.eyesHappy.setAttribute('opacity', rig.state === 'wave' ? '1' : '0');
    if (rig.els.armRIdle) rig.els.armRIdle.setAttribute('opacity', rig.state === 'wave' ? '0' : '1');
    if (rig.els.armRWave) rig.els.armRWave.setAttribute('opacity', rig.state === 'wave' ? '1' : '0');
    if (rig.els.clipboard) rig.els.clipboard.setAttribute('opacity', rig.state === 'thinking' ? '1' : '0');
    if (rig.els.spriteLayer) rig.els.spriteLayer.style.transform = 'none';
    applyMouth(rig.state === 'alert' ? 'alert' : rig.state === 'thinking' ? 'think' : rig.state === 'wave' ? 'happy' : 'idle', rig.state === 'wave');
    syncSpriteState(false);
  }

  function cacheEls() {
    rig.els = {
      stage: document.getElementById('avatar-stage'),
      canvas: document.getElementById('avatar-stage-canvas'),
      statusText: document.getElementById('avatar-status-text'),
      caption: document.getElementById('avatar-caption'),
      voiceBtn: document.getElementById('btn-avatar-voice'),
      collapseBtn: document.getElementById('btn-avatar-collapse'),
      root: document.getElementById('av-root'),
      hairBack: document.getElementById('av-hair-back'),
      hairFront: document.getElementById('av-hair-front'),
      head: document.getElementById('av-head'),
      pupils: document.getElementById('av-pupils'),
      eyesOpen: document.getElementById('av-eyes-open'),
      eyesHappy: document.getElementById('av-eyes-happy'),
      lids: document.getElementById('av-lids'),
      browL: document.getElementById('av-brow-l'),
      browR: document.getElementById('av-brow-r'),
      mouth: document.getElementById('av-mouth'),
      armL: document.getElementById('av-arm-l'),
      armR: document.getElementById('av-arm-r'),
      armRIdle: document.getElementById('av-arm-r-idle'),
      armRWave: document.getElementById('av-arm-r-wave'),
      clipboard: document.getElementById('av-clipboard'),
      micLed: document.getElementById('av-mic-led'),
      spriteLayer: document.getElementById('av-sprite-layer'),
    };
  }

  function applyMouth(key, filled) {
    const m = rig.els.mouth;
    if (!m) return;
    m.setAttribute('d', MOUTH_PATHS[key] || MOUTH_PATHS.idle);
    m.setAttribute('fill', filled ? '#944C3B' : 'none');
  }

  function applyStateVisuals() {
    const st = rig.state;
    const stage = rig.els.stage;
    if (stage) {
      stage.classList.remove('state-idle', 'state-wave', 'state-listening', 'state-thinking', 'state-speaking', 'state-alert');
      stage.classList.add(`state-${st}`);
    }
    if (rig.els.statusText) rig.els.statusText.textContent = STATE_LABELS[st] || 'Siaga';
    if (rig.els.micLed) {
      const ledColor = st === 'thinking' ? '#D4942A' : st === 'alert' ? '#C24A3E' : st === 'speaking' ? '#EFE3C8' : '#63A878';
      rig.els.micLed.setAttribute('fill', ledColor);
    }
    if (rig.els.browL && rig.els.browR) {
      if (st === 'thinking') {
        rig.els.browL.setAttribute('d', 'M132 61 Q139 56 147 60');
        rig.els.browR.setAttribute('d', 'M164 64 Q173 62 182 64');
      } else if (st === 'alert') {
        rig.els.browL.setAttribute('d', 'M132 60 Q140 62 147 65');
        rig.els.browR.setAttribute('d', 'M164 65 Q172 62 182 60');
      } else if (st === 'wave' || st === 'listening') {
        rig.els.browL.setAttribute('d', 'M132 60 Q139 56 147 60');
        rig.els.browR.setAttribute('d', 'M164 60 Q173 56 182 60');
      } else {
        rig.els.browL.setAttribute('d', 'M132 63 Q139 59 147 62');
        rig.els.browR.setAttribute('d', 'M164 62 Q173 59 182 63');
      }
    }
    if (rig.els.armRIdle) rig.els.armRIdle.setAttribute('opacity', st === 'wave' ? '0' : '1');
    if (rig.els.armRWave) rig.els.armRWave.setAttribute('opacity', st === 'wave' ? '1' : '0');
    if (rig.els.clipboard) rig.els.clipboard.setAttribute('opacity', st === 'thinking' ? '1' : '0');
    syncSpriteState(false);
  }

  function setState(next, opts = {}) {
    if (!STATE_LABELS[next]) next = 'idle';
    clearTimeout(rig.revertTimer);
    rig.state = next;
    applyStateVisuals();

    if (rig.els.caption) {
      rig.els.caption.textContent = opts.caption || DEFAULT_CAPTIONS[next] || DEFAULT_CAPTIONS.idle;
    }

    if (opts.autoRevertMs && opts.autoRevertMs > 0) {
      rig.revertTimer = setTimeout(() => {
        if (rig.state === next) setState('idle');
      }, opts.autoRevertMs);
    } else if (next === 'wave') {
      rig.revertTimer = setTimeout(() => {
        if (rig.state === 'wave') setState('idle');
      }, 1900);
    }
    if (next === 'speaking' && !opts.keepSpeaking) {
      const dur = opts.durationMs || 2600;
      rig.speakUntil = performance.now() + dur;
      rig.revertTimer = setTimeout(() => {
        if (rig.state === 'speaking') setState('idle');
      }, dur);
    }
    if (isMotionReduced()) resetPose();
  }

  function tick(now) {
    if (!rig.open || isMotionReduced()) {
      rig.rafId = null;
      return;
    }
    const t = (now - rig.startTime) / 1000;
    const st = rig.state;

    // Gaze targets
    let targetX = rig.pointerX;
    let targetY = rig.pointerY;
    if (st === 'thinking') { targetX = 0.65; targetY = -0.35; }
    else if (st === 'listening') { targetX = rig.pointerX * 0.35; targetY = 0.45; }

    rig.curX += (targetX - rig.curX) * 0.085;
    rig.curY += (targetY - rig.curY) * 0.085;
    rig.hairLagX += (rig.curX - rig.hairLagX) * 0.05;

    // Optional PNG sprite parallax & Visual Novel mouth cadence
    if (customSprites && rig.els.spriteLayer) {
      const breath = Math.sin(t * 1.7) * 1.8;
      rig.els.spriteLayer.style.transform = `translate(${(rig.curX * 3.5).toFixed(2)}px, ${breath.toFixed(2)}px) rotate(${(rig.curX * 1.1).toFixed(2)}deg)`;
      if (st === 'speaking' || now < rig.speakUntil) {
        if (now >= rig.nextTalkSwapAt) {
          rig.spriteTalkFrame = !rig.spriteTalkFrame;
          rig.nextTalkSwapAt = now + 260;
          syncSpriteState(rig.spriteTalkFrame);
        }
      }
      rig.rafId = requestAnimationFrame(tick);
      return;
    }

    // Breathing & Root Motion
    const breathY = Math.sin(t * 1.75) * 1.5;
    const rootRot = Math.sin(t * 0.85) * 0.7 + rig.curX * 0.9;
    if (rig.els.root) {
      rig.els.root.setAttribute('transform', `translate(0, ${breathY.toFixed(2)}) rotate(${rootRot.toFixed(2)} 160 198)`);
    }

    // Head Tracking & Pose Tilt
    let headRot = rig.curX * 5.8;
    let headY = rig.curY * 2.1 + Math.sin(t * 1.75 - 0.5) * 1.0;
    if (st === 'thinking') headRot += 4.5;
    else if (st === 'listening') headRot -= 3.5;
    else if (st === 'speaking') headY += Math.sin(t * 7.8) * 0.95;
    else if (st === 'wave') headRot += Math.sin(t * 4.8) * 2.6;
    if (rig.els.head) {
      rig.els.head.setAttribute('transform', `translate(${(rig.curX * 2.2).toFixed(2)}, ${headY.toFixed(2)}) rotate(${headRot.toFixed(2)} 158 112)`);
    }

    // Hair Secondary Motion
    if (rig.els.hairBack) {
      rig.els.hairBack.setAttribute('transform', `translate(${(-rig.hairLagX * 3.0).toFixed(2)}, ${(breathY * 0.45).toFixed(2)}) rotate(${(-rig.hairLagX * 1.8).toFixed(2)} 158 60)`);
    }
    if (rig.els.hairFront) {
      rig.els.hairFront.setAttribute('transform', `translate(${(rig.hairLagX * 1.2).toFixed(2)}, ${(Math.sin(t * 1.75) * 0.45).toFixed(2)})`);
    }

    // Pupil Tracking
    if (rig.els.pupils) {
      const px = Math.max(-2.1, Math.min(2.1, rig.curX * 2.2));
      const py = Math.max(-1.4, Math.min(1.4, rig.curY * 1.5));
      rig.els.pupils.setAttribute('transform', `translate(${px.toFixed(2)}, ${py.toFixed(2)})`);
    }

    // Arm Rigging (Articulated Bent Wave / Clipboard Thinking / Calm Speak / Alert)
    if (rig.els.armR) {
      if (st === 'wave') {
        const w = -4 + Math.sin(t * 9.5) * 6;
        rig.els.armR.setAttribute('transform', `rotate(${w.toFixed(2)} 200 140)`);
      } else if (st === 'thinking') {
        const th = -4 + Math.sin(t * 2.1) * 1.4;
        rig.els.armR.setAttribute('transform', `translate(-3, -2) rotate(${th.toFixed(2)} 194 142)`);
      } else if (st === 'speaking') {
        const sp = -4 + Math.sin(t * 5.2) * 3.5;
        rig.els.armR.setAttribute('transform', `rotate(${sp.toFixed(2)} 194 142)`);
      } else {
        const id = Math.sin(t * 1.3) * 1.3;
        rig.els.armR.setAttribute('transform', `rotate(${id.toFixed(2)} 194 142)`);
      }
    }
    if (rig.els.armL) {
      const l = st === 'alert' ? -5 : (st === 'speaking' ? Math.sin(t * 5.2 + 1.1) * 3 : -Math.sin(t * 1.3) * 1.4);
      rig.els.armL.setAttribute('transform', `rotate(${l.toFixed(2)} 120 142)`);
    }

    // Organic Blinking & Happy Eyes
    const isHappyEye = st === 'wave';
    let isBlinking = false;
    if (!isHappyEye) {
      if (now >= rig.nextBlinkAt) {
        rig.blinkUntil = now + 130;
        rig.nextBlinkAt = now + 2900 + Math.random() * 2900;
      }
      isBlinking = now < rig.blinkUntil;
    }
    if (rig.els.eyesOpen) rig.els.eyesOpen.setAttribute('opacity', isHappyEye || isBlinking ? '0' : '1');
    if (rig.els.lids) rig.els.lids.setAttribute('opacity', isBlinking ? '1' : '0');
    if (rig.els.eyesHappy) rig.els.eyesHappy.setAttribute('opacity', isHappyEye ? '1' : '0');

    // Anime Lip-Sync
    if (st === 'speaking' || now < rig.speakUntil) {
      const frame = Math.floor(t * 8.5) % 4;
      const keys = ['talk1', 'talk2', 'talk3', 'idle'];
      applyMouth(keys[frame], frame < 3);
    } else if (st === 'wave') {
      applyMouth('happy', true);
    } else if (st === 'thinking') {
      applyMouth('think', false);
    } else if (st === 'alert') {
      applyMouth('alert', false);
    } else {
      applyMouth('idle', false);
    }

    rig.rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (isMotionReduced() || rig.rafId !== null || !rig.open) return;
    rig.startTime = performance.now();
    rig.rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rig.rafId !== null) {
      cancelAnimationFrame(rig.rafId);
      rig.rafId = null;
    }
  }

  function setReducedMotion(flag) {
    rig.userReducedMotion = Boolean(flag);
    if (isMotionReduced()) {
      stopLoop();
      resetPose();
    } else if (rig.open) {
      startLoop();
    }
  }

  function syncVoiceButton() {
    if (!rig.els.voiceBtn) return;
    const blocked = isDeafVisual();
    rig.els.voiceBtn.classList.toggle('active', rig.voiceEnabled && !blocked);
    rig.els.voiceBtn.setAttribute('aria-pressed', String(rig.voiceEnabled && !blocked));
    rig.els.voiceBtn.textContent = blocked ? 'Suara Nonaktif' : (rig.voiceEnabled ? 'Suara Aktif' : 'Suara');
  }

  function setVoiceEnabled(flag, opts = {}) {
    rig.voiceEnabled = Boolean(flag);
    if (!rig.voiceEnabled) stopSpeech();
    syncVoiceButton();
    if (!opts.silent) {
      setState('wave', {
        caption: rig.voiceEnabled ? 'Suara diaktifkan untuk balasan berikutnya.' : 'Mode senyap aktif. Teks balasan tetap tampil lengkap.',
        autoRevertMs: 1800,
      });
    }
    return rig.voiceEnabled;
  }

  function stopSpeech() {
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch { /* ignore */ }
  }

  function speak(rawText) {
    const clean = String(rawText || '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/`/g, '')
      .replace(/•/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 320);

    const estMs = Math.min(5200, Math.max(1800, clean.length * 42));
    if (rig.voiceEnabled && !isDeafVisual() && window.speechSynthesis && clean) {
      try {
        stopSpeech();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = 'id-ID';
        u.rate = 1.02;
        u.onstart = () => setState('speaking', { keepSpeaking: true });
        u.onend = () => { if (rig.state === 'speaking') setState('idle'); };
        u.onerror = () => { setState('speaking', { durationMs: estMs }); };
        window.speechSynthesis.speak(u);
        return;
      } catch { /* fallback to visual lip-sync */ }
    }
    setState('speaking', { durationMs: estMs });
  }

  function toggleVoice() {
    if (isDeafVisual() && !rig.voiceEnabled) {
      setState('idle', {
        caption: 'Mode Visual Tunarungu aktif. Nonaktifkan mode tersebut jika ingin suara otomatis.',
        autoRevertMs: 2600,
      });
      return false;
    }
    return setVoiceEnabled(!rig.voiceEnabled);
  }

  function toggleCompact() {
    rig.compact = !rig.compact;
    if (rig.els.stage) rig.els.stage.classList.toggle('is-compact', rig.compact);
    if (rig.els.collapseBtn) {
      rig.els.collapseBtn.textContent = rig.compact ? 'Luaskan' : 'Ringkas';
    }
  }

  function setOpen(isOpen) {
    rig.open = Boolean(isOpen);
    if (rig.open) {
      startLoop();
    } else {
      stopLoop();
      stopSpeech();
    }
  }

  function renderStageMarkup() {
    const canvas = document.getElementById('avatar-stage-canvas');
    if (canvas) {
      canvas.innerHTML = customSprites ? buildCustomSpriteStage() : buildStageSvg();
    }
    const fabSlot = document.getElementById('chat-fab-avatar');
    if (fabSlot) fabSlot.innerHTML = renderMiniPortrait();
    cacheEls();
    applyStateVisuals();
    if (isMotionReduced()) resetPose();
  }

  // Hook ready for swapping in Nano Banana PNG sprites once server capacity returns.
  function useCustomSprites(spriteMap) {
    customSprites = spriteMap && typeof spriteMap === 'object' ? { ...spriteMap } : null;
    if (customSprites) {
      Object.values(customSprites).forEach((src) => {
        if (typeof src === 'string' && src) {
          const im = new Image();
          im.src = src;
        }
      });
    }
    if (rig.mounted) renderStageMarkup();
  }

  function mount() {
    if (rig.mounted) return;
    if (customSprites) {
      Object.values(customSprites).forEach((src) => {
        if (typeof src === 'string' && src) {
          const im = new Image();
          im.src = src;
        }
      });
    }
    renderStageMarkup();

    window.addEventListener('pointermove', (e) => {
      if (!rig.open || isMotionReduced()) return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const stageRect = rig.els.stage?.getBoundingClientRect();
      const cx = stageRect ? stageRect.left + stageRect.width / 2 : vw - 200;
      const cy = stageRect ? stageRect.top + stageRect.height / 2 : vh - 380;
      rig.pointerX = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(180, vw * 0.35)));
      rig.pointerY = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(160, vh * 0.35)));
    }, { passive: true });

    const greetLines = [
      'Halo, ada berkas tiket ULIN yang perlu diperiksa?',
      'Ketik kode seperti ULIN-0151 untuk ringkasan cepat.',
      'Stok masker, HEPA, dan logistik posko Samarinda bisa dicek di sini.',
    ];
    let greetIdx = 0;
    const triggerWave = () => {
      const msg = greetLines[greetIdx % greetLines.length];
      greetIdx += 1;
      setState('wave', { caption: msg, autoRevertMs: 2200 });
    };

    if (rig.els.canvas) {
      rig.els.canvas.addEventListener('click', triggerWave);
      rig.els.canvas.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerWave(); }
      });
    }
    const waveBtn = document.getElementById('btn-avatar-wave');
    if (waveBtn) waveBtn.addEventListener('click', triggerWave);
    if (rig.els.voiceBtn) rig.els.voiceBtn.addEventListener('click', toggleVoice);
    if (rig.els.collapseBtn) rig.els.collapseBtn.addEventListener('click', toggleCompact);
    syncVoiceButton();
    if (isMotionReduced()) resetPose();

    rig.mounted = true;
  }

  window.UlinAvatar = {
    mount,
    setOpen,
    setState,
    speak,
    stopSpeech,
    toggleVoice,
    setVoiceEnabled,
    syncVoiceButton,
    setReducedMotion,
    isMotionReduced,
    isVoiceEnabled: () => rig.voiceEnabled,
    toggleCompact,
    renderMiniPortrait,
    useCustomSprites,
    getState: () => rig.state,
  };
})();

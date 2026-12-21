# 《青鋒問道》開源美化素材包 — 授權與署名

整理日期：2026-12-21（台北時間）。每一個收錄檔案的來源、作者與授權如下。

## 字型

| 檔案 | 原作 | 作者 | 來源 | 授權 | 修改 |
|---|---|---|---|---|---|
| `fonts/QingfengBrush-subset.woff2` | 莫大毛筆字體 Bakudai Regular 1.48 | Chun yu Yao（max32002），基於青柳衡山 KouzanBrushFont | https://github.com/max32002/bakudaifont | SIL Open Font License 1.1 | 已子集化為 WOFF2。原字型保留名稱為 **Bakudai**，因此子集版已更名為 **Qingfeng Brush**，未沿用保留名稱。著作權聲明與 OFL 全文見 `licenses/OFL-1.1-Bakudai.txt`。 |

子集內容：台灣教育部 4808 常用字、ASCII、常用標點，以及《青鋒問道》v30 原始碼中出現的字。原字型本身沒有「廄」字（遊戲文字「馬廄」），此字會退回系統字型。

OFL 允許免費商用與嵌入遊戲；不可單獨販售字型檔。

## 背景音樂

| 檔案 | 作品 | 作者 | 來源 | 授權 | 修改 |
|---|---|---|---|---|---|
| `bgm/bgm_town.mp3` | 古琴《平沙落雁》Pingsha Luoyan | Charlie Huang | https://commons.wikimedia.org/wiki/File:Pingsha_Luoyan.ogg | CC BY 2.5 https://creativecommons.org/licenses/by/2.5/ | 截取開頭 81.2 秒，頭尾各 1.5 秒淡入淡出，響度調整至約 -18 LUFS，轉為 96 kbps 單聲道 MP3。 |
| `bgm/bgm_battle.mp3` | Horde War Drums loop | William Hector | https://opengameart.org/content/horde-war-drums-loop | CC0 1.0 https://creativecommons.org/publicdomain/zero/1.0/ | 原 14.77 秒循環重複並交叉淡化，接成約 58.8 秒可循環段落，響度調整至約 -17 LUFS，轉為 112 kbps MP3。 |

建議署名（CC BY 2.5 必須標註）：

> 古琴《平沙落雁》演奏：Charlie Huang，來源 Wikimedia Commons，CC BY 2.5。

## 音效

| 檔案 | 作品 | 作者 | 來源 | 授權 | 修改 |
|---|---|---|---|---|---|
| `sfx/sfx_sword_clash.mp3` | sword_clash.4（20 Sword Sound Effects, Attacks and Clashes） | StarNinjas | https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes | CC0（作者希望被署名，非強制） | 去除前後靜音，輕度限制峰值，響度約 -14 LUFS，MP3。 |
| `sfx/sfx_gong.mp3` | Temple Gong 2 | kerozenne | https://freesound.org/people/kerozenne/sounds/803159/ | CC0 | 取出約 7.26 秒處的單次鑼聲，裁到下一次敲擊之前，尾端淡出，響度約 -14 LUFS，MP3。 |
| `sfx/sfx_guzheng_chime.mp3` | LOVELY CHINESE GUZHENG PLUCKED | Pufermufin | https://freesound.org/people/Pufermufin/sounds/396868/ | CC0 | 取出約 53.76 秒處的單音撥弦，使用左聲道避免左右反相，裁掉下一個音，MP3。峰值受限，整體響度約 -16.5 LUFS。 |
| `sfx/sfx_gallop.mp3` | Horse Gallop Loop（gallop_02） | 錄音 Alan McKinney（alanmcki）；OpenGameArt 上傳者 AntumDeluge | https://opengameart.org/content/horse-gallop-loop （原始 https://freesound.org/s/403025/） | CC BY 3.0 https://creativecommons.org/licenses/by/3.0/ | 去除前後靜音，保留步伐間的自然間隔，MP3。峰值約 -2 dBFS；因步伐之間有空隙，整體響度約 -26 LUFS，無法在不削波的情況下拉到 -14 LUFS。 |

建議署名（CC BY 3.0 必須標註）：

> 馬蹄奔馳音效：Alan McKinney，CC BY 3.0，經 OpenGameArt 發布。

## 刀光序列幀

| 檔案 | 作品 | 作者 | 來源 | 授權 | 修改 |
|---|---|---|---|---|---|
| `vfx/slash_vfx_0.webp` | Slash Effect Collection，圓弧掃斬 3 幀 | MetaShinryu | https://opengameart.org/content/slash-effect-collection | CC0 | 從 Small Sheet 拆出各幀，置中排成橫向透明 WebP。 |
| `vfx/slash_vfx_1.webp` | 同上，下劈弧 5 幀 | MetaShinryu | 同上 | CC0 | 同上 |
| `vfx/slash_vfx_2.webp` | 同上，上挑弧轉橫斬 6 幀 | MetaShinryu | 同上 | CC0 | 同上；原本相黏的後三幀已分開。 |
| `vfx/slash_vfx_3.webp` | 同上，直立月牙 4 幀 | MetaShinryu | 同上 | CC0 | 同上 |

未收錄：同一包的 Big 單張軟邊刀光（含不適合的垂墜造型）、Huge 尖刺突進，以及 High resolution slash effects（外形像羽毛／翅膀，不像劍弧）。

## 遊戲內建議署名文字

```
字型：莫大毛筆字體（Bakudai）© Chun yu Yao，SIL OFL 1.1；本遊戲使用之子集版更名為 Qingfeng Brush。
古琴《平沙落雁》：Charlie Huang，Wikimedia Commons，CC BY 2.5。
馬蹄音效：Alan McKinney，CC BY 3.0。
戰鼓、劍擊、鑼、古箏、刀光：William Hector、StarNinjas、kerozenne、Pufermufin、MetaShinryu，CC0。
```

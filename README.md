# CUHK Digital Twin · 香港中文大學山城漫遊

從馬料水的東鐵月台出發，越過未圓湖，沿著百萬大道走到圖書館。三個全景視角、十處地標、七條步行路線，均可在日間、黃昏和夜景中探索。

[下載離線網頁](https://github.com/sxontheway/cuhk-digital-twin/releases/latest/download/CUHK-Digital-Twin.html) · [下載 1080p 60 fps 漫遊影片](https://github.com/sxontheway/cuhk-digital-twin/releases/latest/download/CUHK-Digital-Twin-1080p60.mp4) · [瀏覽截圖](preview/)

![山海全景](preview/campus.jpg)

## 開始漫遊

下載獨立網頁或儲存倉庫中的 `index.html`，用支援 WebGL 的瀏覽器打開。場景、紋理、地圖和執行程式已內嵌，不需連網或啟動伺服器。

點選全景上的地標，或在「地標」清單選景。拖動旋轉，滾輪或雙指縮放，右鍵或雙指拖動平移。近景限制部分角度，切換到「360° 環瞰」便能從空中繞行。

- 按 H 隱藏介面，再按 H 或點畫面即可還原。R 重設視角，Esc 回到全景。
- 數字 1 至 9 和 0 分別前往十站，左右鍵換站。
- 第 1 至 7 站可切換到「步行」。W 和 S 前進後退，A 和 D 左右移動。空格控制走停，也可直接拖動進度條。預設第一人稱，按人像圖示切換至第三人稱跟拍。

| 站點 | 畫面 | 可附於網址末端的片段 |
|---|---|---|
| 01 大學站 | A 出口與彎曲月台。選「月台」重播列車進站 | `#station` · `#station-platform` |
| 02 未圓湖 | 拱橋、獅子亭與湖面倒影 | `#lake` |
| 03 崇基禮拜堂 | 石牆、門廊和花木間的短步道 | `#chapel` |
| 04 逸夫科學大樓 | 彩色波浪玻璃幕牆和彎道 | `#shaw` |
| 05 大學正門 | 立體校名、華表與榕樹 | `#entrance` |
| 06 百萬大道 | 灰色啞光鋪面、回紋邊帶和雙球燈 | `#mall-walk` |
| 07 仲門 | 圖書館新翼和惠園。第 6、7 站都可選「惠園」 | `#gate` · `#gate-garden` |
| 08 聯合水塔 | 淑女塔 | `#lady` |
| 09 新亞水塔 | 君子塔 | `#gentleman` |
| 10 合一亭 | 榕蔭下的池水與吐露港 | `#harmony` |

| 未圓湖 | 圖書館新翼及惠園 |
|---|---|
| ![未圓湖](preview/lake.jpg) | ![惠園](preview/garden.jpg) |
| 逸夫科學大樓 | 大學站 |
| ![逸夫科學大樓](preview/shaw.jpg) | ![大學站](preview/station.jpg) |
| 百萬大道 | 合一亭 |
| ![百萬大道](preview/mall.jpg) | ![合一亭](preview/harmony.jpg) |

## 修改與測試

使用 Node.js 20 或更新版本，瀏覽器測試需要本機安裝 Chrome。

```sh
npm ci
npm run build
npm test
```

- `src/` 包含 Three.js 場景、介面、相機、步道和著色器。更換機位或地標後，執行 `npm run thumbs` 更新縮圖並重新打包。
- `research/` 保存地形和地圖資料。修訂地形時，可用安裝了 NumPy 和 Shapely 2 的 Python 執行 `python3 src/pack.py`，再重新打包。
- `bake/` 包含可編輯的 Blender 工程、生成腳本和預先烘焙的結果。一般構建不需 Blender、CUDA 或雲端運算。
- `check/` 包含離線互動、機位、步行路線及影片測試。畫面為藝術化重建，建築尺寸、路線與植被經過調整，僅供漫遊。

## 渲染預覽影片

全片 46.5 秒，1920 × 1080，無聲。每個畫格以四次相機採樣合成，字幕只繪製一次。以下命令在 macOS 上使用 AVFoundation 編碼，需要約 4 GB 暫存空間。輸出檔名須未被佔用。

```sh
npm run film
clang -fobjc-arc -O2 -framework Foundation -framework AVFoundation -framework CoreMedia -framework CoreVideo -framework ImageIO -framework CoreGraphics check/cinema.m -o check/cinema
check/cinema CUHK-Digital-Twin-1080p60.mp4 2790 60
node check/decode.mjs
```

[資料、參考及授權](CREDITS.md)

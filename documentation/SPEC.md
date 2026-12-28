# Master prompt: DB HR & Recruitment platform

Act as a senior full-stack developer, software architect and UI/UX designer. Build a complete, production-quality HR consultancy and recruitment platform: public website, job portal, CV submission, employer enquiries and a protected admin dashboard. It is a real full-stack application, not a static prototype.

## Brand

- **Company name:** DB HR & Recruitment (the default in settings; still editable by an admin).
- **Logos:** save the code below unchanged in `frontend/src/assets/`. Use `logo.svg` on light and lavender backgrounds, `logo-dark.svg` on charcoal (footer and dark sections) and `logo-icon.svg` for the favicon, mobile navbar and social avatar. Do not redraw, recolour or stretch them. Text is already converted to paths, so no font is needed.
- Where the logo is set in admin settings, these files are the defaults.

### `logo.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 604 220" role="img" aria-label="DB HR &amp; Recruitment"><rect x="18" y="30" width="180" height="180" rx="34" fill="#151617"/><rect x="8" y="20" width="180" height="180" rx="34" fill="#B09CFB" stroke="#151617" stroke-width="6"/><path fill="#151617" d="M42.5 79.5H65.7Q74.6 79.5 80.4 81Q86.2 82.4 89.6 85.2Q92.9 87.9 94.5 91.8Q96.1 95.7 96.6 100.5Q97 105.3 96.9 110.9Q96.8 115.1 96.5 119.2Q96.2 123.2 94.8 126.6Q93.4 130 90.1 132.6Q86.9 135.2 80.9 136.6Q75 138 65.6 138H42.5ZM71.2 117V100.6Q71.2 100.3 70.9 99.4Q70.7 98.6 69.2 98.6Q67.6 98.6 67.4 99.4Q67.1 100.3 67.1 100.6V117Q67.1 117.3 67.4 118.2Q67.6 119.1 69.2 119.1Q70.7 119.1 70.9 118.2Q71.2 117.3 71.2 117ZM148.6 107.6Q151.2 109.7 152.8 113.1Q154.4 116.5 154.4 121.4Q154.4 127.7 151.8 131.4Q149.3 135 145.2 136.5Q141.1 138 136.4 138H99.9V79.5H133Q137.9 79.5 142.3 81.2Q146.8 82.9 149.5 86.5Q152.3 90.2 152.3 95.9Q152.3 100.2 151.4 103Q150.4 105.9 148.6 107.6ZM128.8 98.7H123.2V102.8H129.1Q129.7 102.8 130.5 102.4Q131.2 102.1 131.2 100.8Q131.2 99.5 130.3 99.1Q129.4 98.7 128.8 98.7ZM123.2 118.7H131.1Q131.7 118.7 132.4 118.3Q133.2 117.9 133.2 116.7Q133.2 115.4 132.3 115Q131.4 114.6 130.8 114.6H123.2Z"/><circle cx="180" cy="36" r="30" fill="#FFBE98" stroke="#151617" stroke-width="6"/><path d="M180 51V23M168 34l12-12 12 12" fill="none" stroke="#151617" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path fill="#151617" d="M252 59.3H277.7Q287.5 59.3 293.9 61Q300.3 62.6 304.1 65.6Q307.8 68.6 309.6 72.9Q311.3 77.2 311.8 82.5Q312.2 87.9 312.2 94Q312.1 98.7 311.7 103.2Q311.4 107.6 309.9 111.4Q308.3 115.2 304.7 118Q301.1 120.9 294.5 122.4Q288 124 277.6 124H252ZM283.8 100.8V82.7Q283.8 82.3 283.5 81.4Q283.2 80.4 281.5 80.4Q279.8 80.4 279.5 81.4Q279.2 82.3 279.2 82.7V100.8Q279.2 101.1 279.5 102.1Q279.8 103.1 281.5 103.1Q283.2 103.1 283.5 102.1Q283.8 101.1 283.8 100.8ZM369.3 90.4Q372.2 92.7 373.9 96.4Q375.7 100.2 375.7 105.7Q375.7 112.7 372.9 116.7Q370.1 120.7 365.6 122.4Q361 124 355.8 124H315.5V59.3H352.1Q357.5 59.3 362.4 61.2Q367.3 63.1 370.3 67.1Q373.4 71.2 373.4 77.5Q373.4 82.2 372.3 85.3Q371.3 88.5 369.3 90.4ZM347.4 80.6H341.2V85.1H347.8Q348.4 85.1 349.2 84.7Q350 84.3 350 82.9Q350 81.5 349.1 81Q348.1 80.6 347.4 80.6ZM341.2 102.7H350Q350.6 102.7 351.4 102.2Q352.2 101.8 352.2 100.5Q352.2 99.1 351.3 98.6Q350.3 98.1 349.6 98.1H341.2ZM434.7 77.5V59.3H461.9V124H434.7V103.2H427.9V124H400.7V59.3H427.9V77.5ZM492.5 124H466V59.3H504.5Q509.9 59.3 514.4 61.3Q518.9 63.2 521.6 67.5Q524.3 71.8 524.3 78.9Q524.3 80.9 524 83.3Q523.7 85.6 522.7 87.9Q521.7 90.2 519.6 92Q517.5 93.8 514 94.9L527.3 124H497.8L493.3 106.7H492.5ZM498.3 80H490.2V84.5H498.6Q499.2 84.5 500 84.1Q500.8 83.7 500.8 82.3Q500.8 80.9 499.9 80.4Q499 80 498.3 80Z"/><path fill="#151617" d="M262.1 180.5Q257.6 180.5 255.4 178.9Q253.1 177.2 253.1 174Q253.1 172.5 253.6 171.3Q254.1 170 255.3 168.9Q256.4 167.9 258.2 166.8Q257.4 166 256.9 165.2Q256.3 164.4 256 163.6Q255.7 162.7 255.7 161.6Q255.7 158.8 257.7 157.1Q259.7 155.3 263.5 155.3Q266.1 155.3 267.8 156.1Q269.6 156.9 270.5 158.3Q271.3 159.6 271.3 161.3Q271.3 163.5 270 165Q268.7 166.4 266.1 167.8L269.3 171.8Q270 170.7 270.1 168.7L276 169.3Q275.9 171.2 275.1 173Q274.4 174.8 273.1 176.1L276.5 180H269.7L269 179.1Q267.8 179.8 266 180.2Q264.2 180.5 262.1 180.5ZM262.6 175.5Q263.5 175.5 264.1 175.4Q264.8 175.2 265.1 174.9L261.2 170.2Q260.2 170.9 259.7 171.6Q259.2 172.3 259.2 173.3Q259.2 174.3 260.1 174.9Q260.9 175.5 262.6 175.5ZM263.1 164.5Q263.9 164.1 264.4 163.7Q264.9 163.3 265.1 162.8Q265.3 162.4 265.3 161.8Q265.3 161 264.9 160.6Q264.4 160.1 263.6 160.1Q262.7 160.1 262.2 160.6Q261.7 161.1 261.7 161.9Q261.7 162.3 261.8 162.7Q262 163.1 262.3 163.6Q262.6 164 263.1 164.5ZM296.8 180V155.9H307.8Q310.5 155.9 312.5 156.7Q314.5 157.6 315.6 159.2Q316.7 160.9 316.7 163Q316.7 164.7 316 166Q315.3 167.3 314.1 168.2Q312.9 169 311.2 169.3L311.1 168.9Q313.6 168.9 314.9 170Q316.2 171 316.3 173.1L316.9 180H310.8L310.5 174.1Q310.3 172.8 309.7 172.1Q309 171.5 307.2 171.5H302.7V180ZM302.7 166.6H306.9Q308.7 166.6 309.7 165.9Q310.6 165.1 310.6 163.6Q310.6 162.2 309.7 161.4Q308.7 160.7 306.8 160.7H302.7ZM325.8 180V155.9H343.1V160.7H331.7V165.5H342.7V170.3H331.7V175.2H343.4V180ZM362.7 180.5Q359.4 180.5 356.8 179Q354.2 177.6 352.7 174.7Q351.2 171.9 351.2 168Q351.2 164.1 352.6 161.3Q354 158.4 356.7 156.9Q359.3 155.3 362.8 155.3Q367.7 155.3 370.4 157.7Q373.1 160.1 373.9 164.5L367.7 164.8Q367.3 162.6 366.1 161.4Q364.8 160.1 362.8 160.1Q361 160.1 359.8 161.1Q358.6 162.1 357.9 163.9Q357.3 165.7 357.3 168Q357.3 170.3 358 172.1Q358.6 173.8 359.9 174.8Q361.1 175.7 362.8 175.7Q365 175.7 366.2 174.4Q367.4 173.1 367.7 170.8L373.9 171Q373.4 174.1 372 176.2Q370.6 178.3 368.3 179.4Q365.9 180.5 362.7 180.5ZM382.5 180V155.9H393.5Q396.2 155.9 398.2 156.7Q400.2 157.6 401.3 159.2Q402.4 160.9 402.4 163Q402.4 164.7 401.7 166Q401 167.3 399.8 168.2Q398.6 169 396.9 169.3L396.8 168.9Q399.3 168.9 400.6 170Q401.8 171 402 173.1L402.6 180H396.5L396.1 174.1Q396 172.8 395.3 172.1Q394.6 171.5 392.9 171.5H388.4V180ZM388.4 166.6H392.6Q394.4 166.6 395.4 165.9Q396.3 165.1 396.3 163.6Q396.3 162.2 395.3 161.4Q394.4 160.7 392.5 160.7H388.4ZM421.2 180.5Q418.1 180.5 415.8 179.4Q413.5 178.3 412.2 176.2Q411 174.1 411 171.2V155.9H416.9V171.2Q416.9 173.3 418 174.5Q419.1 175.7 421.2 175.7Q423.3 175.7 424.4 174.5Q425.5 173.3 425.5 171.2V155.9H431.4V171.2Q431.4 174.1 430.2 176.2Q428.9 178.3 426.6 179.4Q424.3 180.5 421.2 180.5ZM440.5 180V155.9H446.5V180ZM461.3 180V160.7H454.1V155.9H474.3V160.7H467.2V180ZM482 180V155.9H489.8L495.5 172.3L501.1 155.9H508.9V180H503V165.4L497.7 179.9H493.1L487.9 165.4V180ZM518.5 180V155.9H535.9V160.7H524.4V165.5H535.4V170.3H524.4V175.2H536.1V180ZM544.9 180V155.9H551.1L559.9 171V155.9H565.8V180H559.6L550.8 165.5V180ZM580.6 180V160.7H573.5V155.9H593.7V160.7H586.6V180Z"/></svg>
```

### `logo-dark.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 604 220" role="img" aria-label="DB HR &amp; Recruitment"><rect x="18" y="30" width="180" height="180" rx="34" fill="#151617"/><rect x="8" y="20" width="180" height="180" rx="34" fill="#B09CFB" stroke="#151617" stroke-width="6"/><path fill="#151617" d="M42.5 79.5H65.7Q74.6 79.5 80.4 81Q86.2 82.4 89.6 85.2Q92.9 87.9 94.5 91.8Q96.1 95.7 96.6 100.5Q97 105.3 96.9 110.9Q96.8 115.1 96.5 119.2Q96.2 123.2 94.8 126.6Q93.4 130 90.1 132.6Q86.9 135.2 80.9 136.6Q75 138 65.6 138H42.5ZM71.2 117V100.6Q71.2 100.3 70.9 99.4Q70.7 98.6 69.2 98.6Q67.6 98.6 67.4 99.4Q67.1 100.3 67.1 100.6V117Q67.1 117.3 67.4 118.2Q67.6 119.1 69.2 119.1Q70.7 119.1 70.9 118.2Q71.2 117.3 71.2 117ZM148.6 107.6Q151.2 109.7 152.8 113.1Q154.4 116.5 154.4 121.4Q154.4 127.7 151.8 131.4Q149.3 135 145.2 136.5Q141.1 138 136.4 138H99.9V79.5H133Q137.9 79.5 142.3 81.2Q146.8 82.9 149.5 86.5Q152.3 90.2 152.3 95.9Q152.3 100.2 151.4 103Q150.4 105.9 148.6 107.6ZM128.8 98.7H123.2V102.8H129.1Q129.7 102.8 130.5 102.4Q131.2 102.1 131.2 100.8Q131.2 99.5 130.3 99.1Q129.4 98.7 128.8 98.7ZM123.2 118.7H131.1Q131.7 118.7 132.4 118.3Q133.2 117.9 133.2 116.7Q133.2 115.4 132.3 115Q131.4 114.6 130.8 114.6H123.2Z"/><circle cx="180" cy="36" r="30" fill="#FFBE98" stroke="#151617" stroke-width="6"/><path d="M180 51V23M168 34l12-12 12 12" fill="none" stroke="#151617" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path fill="#FAFAF9" d="M252 59.3H277.7Q287.5 59.3 293.9 61Q300.3 62.6 304.1 65.6Q307.8 68.6 309.6 72.9Q311.3 77.2 311.8 82.5Q312.2 87.9 312.2 94Q312.1 98.7 311.7 103.2Q311.4 107.6 309.9 111.4Q308.3 115.2 304.7 118Q301.1 120.9 294.5 122.4Q288 124 277.6 124H252ZM283.8 100.8V82.7Q283.8 82.3 283.5 81.4Q283.2 80.4 281.5 80.4Q279.8 80.4 279.5 81.4Q279.2 82.3 279.2 82.7V100.8Q279.2 101.1 279.5 102.1Q279.8 103.1 281.5 103.1Q283.2 103.1 283.5 102.1Q283.8 101.1 283.8 100.8ZM369.3 90.4Q372.2 92.7 373.9 96.4Q375.7 100.2 375.7 105.7Q375.7 112.7 372.9 116.7Q370.1 120.7 365.6 122.4Q361 124 355.8 124H315.5V59.3H352.1Q357.5 59.3 362.4 61.2Q367.3 63.1 370.3 67.1Q373.4 71.2 373.4 77.5Q373.4 82.2 372.3 85.3Q371.3 88.5 369.3 90.4ZM347.4 80.6H341.2V85.1H347.8Q348.4 85.1 349.2 84.7Q350 84.3 350 82.9Q350 81.5 349.1 81Q348.1 80.6 347.4 80.6ZM341.2 102.7H350Q350.6 102.7 351.4 102.2Q352.2 101.8 352.2 100.5Q352.2 99.1 351.3 98.6Q350.3 98.1 349.6 98.1H341.2ZM434.7 77.5V59.3H461.9V124H434.7V103.2H427.9V124H400.7V59.3H427.9V77.5ZM492.5 124H466V59.3H504.5Q509.9 59.3 514.4 61.3Q518.9 63.2 521.6 67.5Q524.3 71.8 524.3 78.9Q524.3 80.9 524 83.3Q523.7 85.6 522.7 87.9Q521.7 90.2 519.6 92Q517.5 93.8 514 94.9L527.3 124H497.8L493.3 106.7H492.5ZM498.3 80H490.2V84.5H498.6Q499.2 84.5 500 84.1Q500.8 83.7 500.8 82.3Q500.8 80.9 499.9 80.4Q499 80 498.3 80Z"/><path fill="#FAFAF9" d="M262.1 180.5Q257.6 180.5 255.4 178.9Q253.1 177.2 253.1 174Q253.1 172.5 253.6 171.3Q254.1 170 255.3 168.9Q256.4 167.9 258.2 166.8Q257.4 166 256.9 165.2Q256.3 164.4 256 163.6Q255.7 162.7 255.7 161.6Q255.7 158.8 257.7 157.1Q259.7 155.3 263.5 155.3Q266.1 155.3 267.8 156.1Q269.6 156.9 270.5 158.3Q271.3 159.6 271.3 161.3Q271.3 163.5 270 165Q268.7 166.4 266.1 167.8L269.3 171.8Q270 170.7 270.1 168.7L276 169.3Q275.9 171.2 275.1 173Q274.4 174.8 273.1 176.1L276.5 180H269.7L269 179.1Q267.8 179.8 266 180.2Q264.2 180.5 262.1 180.5ZM262.6 175.5Q263.5 175.5 264.1 175.4Q264.8 175.2 265.1 174.9L261.2 170.2Q260.2 170.9 259.7 171.6Q259.2 172.3 259.2 173.3Q259.2 174.3 260.1 174.9Q260.9 175.5 262.6 175.5ZM263.1 164.5Q263.9 164.1 264.4 163.7Q264.9 163.3 265.1 162.8Q265.3 162.4 265.3 161.8Q265.3 161 264.9 160.6Q264.4 160.1 263.6 160.1Q262.7 160.1 262.2 160.6Q261.7 161.1 261.7 161.9Q261.7 162.3 261.8 162.7Q262 163.1 262.3 163.6Q262.6 164 263.1 164.5ZM296.8 180V155.9H307.8Q310.5 155.9 312.5 156.7Q314.5 157.6 315.6 159.2Q316.7 160.9 316.7 163Q316.7 164.7 316 166Q315.3 167.3 314.1 168.2Q312.9 169 311.2 169.3L311.1 168.9Q313.6 168.9 314.9 170Q316.2 171 316.3 173.1L316.9 180H310.8L310.5 174.1Q310.3 172.8 309.7 172.1Q309 171.5 307.2 171.5H302.7V180ZM302.7 166.6H306.9Q308.7 166.6 309.7 165.9Q310.6 165.1 310.6 163.6Q310.6 162.2 309.7 161.4Q308.7 160.7 306.8 160.7H302.7ZM325.8 180V155.9H343.1V160.7H331.7V165.5H342.7V170.3H331.7V175.2H343.4V180ZM362.7 180.5Q359.4 180.5 356.8 179Q354.2 177.6 352.7 174.7Q351.2 171.9 351.2 168Q351.2 164.1 352.6 161.3Q354 158.4 356.7 156.9Q359.3 155.3 362.8 155.3Q367.7 155.3 370.4 157.7Q373.1 160.1 373.9 164.5L367.7 164.8Q367.3 162.6 366.1 161.4Q364.8 160.1 362.8 160.1Q361 160.1 359.8 161.1Q358.6 162.1 357.9 163.9Q357.3 165.7 357.3 168Q357.3 170.3 358 172.1Q358.6 173.8 359.9 174.8Q361.1 175.7 362.8 175.7Q365 175.7 366.2 174.4Q367.4 173.1 367.7 170.8L373.9 171Q373.4 174.1 372 176.2Q370.6 178.3 368.3 179.4Q365.9 180.5 362.7 180.5ZM382.5 180V155.9H393.5Q396.2 155.9 398.2 156.7Q400.2 157.6 401.3 159.2Q402.4 160.9 402.4 163Q402.4 164.7 401.7 166Q401 167.3 399.8 168.2Q398.6 169 396.9 169.3L396.8 168.9Q399.3 168.9 400.6 170Q401.8 171 402 173.1L402.6 180H396.5L396.1 174.1Q396 172.8 395.3 172.1Q394.6 171.5 392.9 171.5H388.4V180ZM388.4 166.6H392.6Q394.4 166.6 395.4 165.9Q396.3 165.1 396.3 163.6Q396.3 162.2 395.3 161.4Q394.4 160.7 392.5 160.7H388.4ZM421.2 180.5Q418.1 180.5 415.8 179.4Q413.5 178.3 412.2 176.2Q411 174.1 411 171.2V155.9H416.9V171.2Q416.9 173.3 418 174.5Q419.1 175.7 421.2 175.7Q423.3 175.7 424.4 174.5Q425.5 173.3 425.5 171.2V155.9H431.4V171.2Q431.4 174.1 430.2 176.2Q428.9 178.3 426.6 179.4Q424.3 180.5 421.2 180.5ZM440.5 180V155.9H446.5V180ZM461.3 180V160.7H454.1V155.9H474.3V160.7H467.2V180ZM482 180V155.9H489.8L495.5 172.3L501.1 155.9H508.9V180H503V165.4L497.7 179.9H493.1L487.9 165.4V180ZM518.5 180V155.9H535.9V160.7H524.4V165.5H535.4V170.3H524.4V175.2H536.1V180ZM544.9 180V155.9H551.1L559.9 171V155.9H565.8V180H559.6L550.8 165.5V180ZM580.6 180V160.7H573.5V155.9H593.7V160.7H586.6V180Z"/></svg>
```

### `logo-icon.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220" role="img" aria-label="DB HR &amp; Recruitment"><rect x="18" y="30" width="180" height="180" rx="34" fill="#151617"/><rect x="8" y="20" width="180" height="180" rx="34" fill="#B09CFB" stroke="#151617" stroke-width="6"/><path fill="#151617" d="M42.5 79.5H65.7Q74.6 79.5 80.4 81Q86.2 82.4 89.6 85.2Q92.9 87.9 94.5 91.8Q96.1 95.7 96.6 100.5Q97 105.3 96.9 110.9Q96.8 115.1 96.5 119.2Q96.2 123.2 94.8 126.6Q93.4 130 90.1 132.6Q86.9 135.2 80.9 136.6Q75 138 65.6 138H42.5ZM71.2 117V100.6Q71.2 100.3 70.9 99.4Q70.7 98.6 69.2 98.6Q67.6 98.6 67.4 99.4Q67.1 100.3 67.1 100.6V117Q67.1 117.3 67.4 118.2Q67.6 119.1 69.2 119.1Q70.7 119.1 70.9 118.2Q71.2 117.3 71.2 117ZM148.6 107.6Q151.2 109.7 152.8 113.1Q154.4 116.5 154.4 121.4Q154.4 127.7 151.8 131.4Q149.3 135 145.2 136.5Q141.1 138 136.4 138H99.9V79.5H133Q137.9 79.5 142.3 81.2Q146.8 82.9 149.5 86.5Q152.3 90.2 152.3 95.9Q152.3 100.2 151.4 103Q150.4 105.9 148.6 107.6ZM128.8 98.7H123.2V102.8H129.1Q129.7 102.8 130.5 102.4Q131.2 102.1 131.2 100.8Q131.2 99.5 130.3 99.1Q129.4 98.7 128.8 98.7ZM123.2 118.7H131.1Q131.7 118.7 132.4 118.3Q133.2 117.9 133.2 116.7Q133.2 115.4 132.3 115Q131.4 114.6 130.8 114.6H123.2Z"/><circle cx="180" cy="36" r="30" fill="#FFBE98" stroke="#151617" stroke-width="6"/><path d="M180 51V23M168 34l12-12 12 12" fill="none" stroke="#151617" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>
```

## 1. How to work

1. Inspect the existing repository first. Explain its structure and never overwrite existing code blindly.
2. Save this prompt as `documentation/SPEC.md` and keep a checklist in `documentation/CHECKLIST.md`. Re-read both at the start of each phase.
3. Build one phase at a time (section 14). Implement real code, run it, test it, fix errors and check the visual output in desktop and mobile widths.
4. After each phase, report what works, what is untested and what you need from me. Then wait for my approval.
5. Start Phase 1 immediately after the checklist. Do not stop at a plan.
6. If credentials are missing, build the integration, document the setup and do not invent keys. Never say something works if you have not run it.
7. No purchases, subscriptions, paid APIs or automatic upgrades.

## 2. Product and users

- **Companies** explore services and send hiring enquiries (no login).
- **Candidates** browse jobs, submit a CV and apply as guests (no login in version 1).
- **Staff** sign in: Super Admin, HR Admin, Recruiter.

Company name, logo, contacts, offices, founding year, social links and counters are editable in admin settings. Use original branding and copy, and royalty-free images with sources recorded. Never invent company facts, statistics, testimonials or client logos. Label all demo data as demo, and hide empty sections in production.

## 3. Design system: "Claymorphic Comic Ledger" (highest priority)

Inspiration only, do not copy: https://www.creem.io/. Neobrutalism with claymorphic softness, comic-style cards and buttons, flat pastel blocks. No generic Bootstrap or blue-and-white HR template.

**Tokens**

```
--background: #181818;
--background-dark: #151617;
--surface-panel: #0D0E0F;
--background-light: #F5F2F0;
--border-ink: #151617;
--accent-lavender: #B09CFB;
--accent-coral: #FFBE98;
--accent-mint: #4ECB71;
--text-primary: #151617;
--text-inverse: #FAFAF9;
```

Off-white dominates, lavender is the brand colour, charcoal is for selected sections and the footer, coral is for main calls to action, mint is a rare accent. Avoid gradients. Meet WCAG AA contrast.

**Type:** Geist Sans for body; Gasoek One for display headlines only. Self-host both. Hero 100–125px desktop, section headings about 48px, large body 20px, body 16px, labels 14px bold. Scale with `clamp()`.

**Layout:** max width 1280px, section padding 64px on desktop (less on mobile), gaps about 50px, asymmetric two-column layouts, generous whitespace, card radius 12–16px, 2px solid ink border, hard shadow 2–3px offset.

**Signature elements:** lavender heroes, wavy SVG dividers, dark feature sections, grid texture on some dark panels, radial accents behind media, sticker-like buttons, comic decorations, illustrated icons, logo marquee, custom loading states.

**Navbar:** centred bounded rectangle, max 1280px, about 64px high, 2px black border, square outer corners, sticky. Not a full-width pill.

**Buttons:** 12px radius, 2px black border, hard shadow, press animation that moves the button and shrinks the shadow. Primary: coral with black text. Secondary: lavender. Dark: charcoal with white text.

**Motion:** Framer Motion and CSS, about 150ms base: scroll reveals, counters, hero slider, marquee, accordions, dropdowns, card hovers, smooth scrolling, skeletons. Respect `prefers-reduced-motion`. Autoplaying content has a pause control.

## 4. Stack and architecture

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion, Lucide, React Hook Form, Zod.
- **API:** Hono on Cloudflare Workers, REST, TypeScript. No Express, Spring Boot or Prisma.
- **Data:** Supabase PostgreSQL, Auth and Storage, SQL migrations.
- **Email:** Resend. **Source control:** GitHub.
- **Deployment:** one Cloudflare Worker serves the built frontend as static assets and the API under `/api/*`, on the free `workers.dev` subdomain. Same origin, so staff session cookies are HTTP-only, Secure and SameSite, with CSRF protection.

Monorepo:

```
hr-consultancy/
  frontend/src/   components, layouts, pages, admin, hooks, services, schemas, types, utils, assets
  backend/src/    modules (one per domain), middleware, config, validators, utils, index.ts
  database/       migrations, seed.sql, README.md
  documentation/
  .env.example
  README.md
```

Frontend and backend run independently in development. Keep modules small and dependencies few.

**Free tier:** before Phase 2, check current official limits for Cloudflare, Supabase and Resend and record them with dates in `documentation/LIMITS.md`. Plan around Worker CPU time, database size, file storage, inactivity pausing, missing automatic backups and email quotas. Where a feature does not fit, tell me and propose a free alternative.

## 5. Public pages

Shared navbar and footer on: Home, About, Services, Executive Search, Talent Acquisition, Bulk Hiring, Resume Writing, Industries, 18 industry pages, Jobs, Job Details, Contact, Hire Talent, Submit CV, Privacy Policy, Terms, and a 404 page.

### Home (in this order)

1. Top bar (clickable email and phone, social links) and navbar: Home, About, Services dropdown, Industries, Jobs, Contact, Submit CV button. Animated drawer on mobile.
2. Three-slide hero with headline, description, image or illustration, Find Talent and Find Jobs buttons, arrows, dots, autoplay, lavender background and wavy transition:
   - "The Right Talent. The Right Opportunity."
   - "Building Teams That Build Businesses."
   - "Your Next Career Starts Here."
3. About summary: introduction, mission, vision, core values, Explore More, image.
4. "Established in" banner (year from settings).
5. Four service cards: image, title, description, Read More.
6. Core values band over an image with a contrasting overlay.
7. Carousel of all 18 industries with image, name and link.
8. Animated counters: assignments completed, clients served, recruitment professionals.
9. Testimonial slider (name, designation, company, text); approved genuine entries only.
10. Banner: "Talent Is Our Business. Your Success Is Our Mission." with Contact Us.
11. Marquee of approved client logos.
12. Latest jobs: title, location, experience, type, salary if given, View Details.
13. Footer: logo, introduction, Facebook, Instagram, LinkedIn, WhatsApp, service and page links, contacts, address, Privacy, Terms, current year, developer credit.

### About

Title banner, company story and introduction, mission, vision, six expandable core values, why choose us, recruitment approach, call to action.

### Service pages

Each has a title banner, breadcrumbs, a sidebar linking all four services, content, images, benefits, process, and a consultation form (name, email, subject, message).

- **Executive Search:** leadership and senior hiring, executive sourcing, screening method, industry expertise.
- **Talent Acquisition:** requirement analysis, job description, sourcing, screening, interview coordination, final selection, onboarding support.
- **Bulk Hiring:** workforce planning, large-scale recruitment, screening, interview scheduling, campaign management, deployment planning.
- **Resume Writing:** professional, ATS-friendly and executive resumes, LinkedIn optimisation, career positioning.

### Industries

Manufacturing; EPC; Oil, Gas and Petrochemical; Power and Utility; Real Estate and Construction; Cement; Shipping and Logistics; Freight Forwarding; Information Technology; Laboratories; Education; Retail and FMCG; Printing and Packaging; Telecom; Fertilizer and Pesticides; PR, Media and Advertising; Pharma and Healthcare; Banking and Finance.

Each page: hero image, overview, hiring challenges, common positions, recruitment solutions, enquiry button. One reusable template with distinct content per industry.

### Contact and Hire Talent

- **Contact:** phone, email, head office and branches, Google Maps embed (no paid API key), WhatsApp button, form (name, phone, email, subject, message).
- **Hire Talent:** company name, contact person, designation, work email, phone, industry, location, roles needed, number of positions, experience level, timeline, message, consent.

The Find Talent button links to Hire Talent. All submissions are saved in the database.

## 6. Job portal

- **Listing:** keyword search; filters for industry, location, experience, employment type and salary; newest sort; server-side pagination; filters kept in the URL.
- **Details:** title, company (with a "confidential" option), location, experience, salary range, type, description, responsibilities, requirements, skills, deadline, Apply Now.
- **Statuses:** Draft, Published, Closed, Archived. Only published jobs before their deadline are public.
- **Apply:** name, email, mobile, location, experience, current company, resume, optional note, consent. Show confirmation. One application per normalised email per job, enforced by a database constraint.

## 7. Submit CV

Multi-section form:

- **Personal:** full name, email, mobile, location. Do not ask for gender or date of birth.
- **Professional:** current company, designation, total experience, current or last annual salary in INR (optional).
- **Education:** qualification dropdown, institute.
- **Profile:** industry or function dropdown, comma-separated skills.
- **Documents:** resume (required), portfolio URL (optional).
- **Consent (required):** "I consent to the collection and processing of my information for recruitment purposes and agree to the Privacy Policy."

**Guest safety:** a public submission never overwrites an existing candidate record or resume. Store it as a new submission for staff to merge. Public responses never reveal whether an email is already registered, except a neutral duplicate-application message that exposes no personal data.

**Resume security**

- PDF, DOC and DOCX only; maximum 2 MB by default, configurable.
- The browser uploads straight to a private Supabase bucket using a short-lived signed upload URL.
- The server enforces size and type, checks file signatures before accepting the record, and generates safe filenames.
- No public resume URLs. Staff download through short-lived signed URLs, and downloads are logged.
- Handle upload errors and delete abandoned uploads.

## 8. Admin dashboard

Same design language, but readability comes first. Tables work on mobile, with search, filters, pagination, and loading, empty and error states.

- **Overview:** candidates, total and published jobs, total and pending applications, enquiries, recent applications and enquiries, recruitment statistics.
- **Candidates:** view, search; filter by skills, experience, location, industry; edit, merge duplicates, download resume, archive, delete.
- **Jobs:** create, edit, publish, close, archive, view applications.
- **Applications:** view, change status (Received, Under Review, Shortlisted, Interview Scheduled, Selected, Rejected), internal notes, schedule interviews (date, time zone, mode, location or link, interviewer), history.
- **Enquiries:** contact, consultation and employer enquiries; New, In Progress, Contacted, Resolved.
- **Content:** hero slides, About, services, industries, testimonials, client logos, counters, contacts, social links, settings.
- **Users:** create, deactivate, assign roles.

| Area | Super Admin | HR Admin | Recruiter |
|---|---|---|---|
| Users, roles, site settings | Yes | No | No |
| Website content | Yes | Yes | No |
| Jobs | Yes | Yes | View and edit assigned |
| Candidates and applications | Yes | Yes | Yes |
| Delete candidate data | Yes | Yes | No |
| Enquiries | Yes | Yes | No |

## 9. Database

Tables: profiles, roles, user_roles, candidates, candidate_education, candidate_skills, resumes, companies, jobs, job_assignments, job_applications, application_history, interviews, recruiter_notes, enquiries, consultation_requests, industries, services, testimonials, client_logos, homepage_slides, website_settings, consent_records, audit_log.

UUID keys, foreign keys, unique constraints, indexes, created and updated timestamps, archive and deletion rules. Row Level Security on every table holding personal or staff data, with no anonymous reads of it. The service-role key stays on the server only.

**Retention:** configurable period, default 24 months, then flag for staff review. Support deletion requests, removing the database records and stored files together. Record the consent text version and time. Flag Indian data protection obligations for review by a qualified person before launch.

## 10. Authentication and security

Supabase Auth for staff: login, logout, password reset, session refresh, protected routes and endpoints. The first Super Admin is created by a documented script; there is no public sign-up.

Verify authentication and role on the server for every protected request; never trust the frontend. Add Zod validation, input sanitisation, rate limiting, Cloudflare Turnstile on public forms, strict CORS, security headers and safe error messages.

## 11. Email

HTML templates for: CV submitted, new application, employer enquiry, consultation request, interview scheduled, status updated.

Without a verified domain, Resend sends only to the account owner's address. So in version 1, send admin alerts only, show candidates on-screen confirmation with a reference number, and keep candidate emails behind a setting that stays off until a domain is verified. Check the limits of Supabase's built-in email for password resets and document a manual fallback.

A failed email never loses a submission. Log failures.

## 12. SEO, performance, accessibility

Clean URLs, unique titles and descriptions, canonicals, Open Graph, sitemap, robots.txt, structured data (including JobPosting), lazy and responsive images, semantic HTML, keyboard access, good Core Web Vitals.

Link previews and crawlers must get correct metadata without running JavaScript: prerender static pages and inject metadata for job pages in the Worker. The sitemap reflects published jobs.

Google Analytics is optional, set by a tracking ID, and loads only after consent.

## 13. Testing

- **Frontend:** components, form validation, navigation.
- **Backend:** API, authentication, role permissions, RLS, database operations, uploads, duplicates.
- **End to end:** CV submission, job search, application, enquiry, admin login, job creation, candidate management, status updates.
- Check mobile, tablet, laptop and desktop layouts. Redesign for small screens rather than shrinking.

Write tests in the same phase as the feature.

## 14. Phases

1. **Foundation:** repository, tooling, tokens, fonts, buttons, cards, navbar, footer, layout, homepage with labelled demo data.
2. **Backend:** Hono, Supabase, migrations, RLS, staff auth, APIs, file storage. Connect the homepage.
3. **Public pages:** About, services, industries, Contact, Hire Talent, Submit CV, Privacy, Terms.
4. **Job portal:** listing, filters, details, application.
5. **Admin:** all modules in section 8.
6. **Integrations:** email, WhatsApp, Maps, analytics, SEO.
7. **Release:** full testing, deployment, live checks, handover.

A phase is complete only when its tests pass and earlier features still work.

## 15. Deliverables

The deployed application, source in GitHub, migrations, seed data, tests, `.env.example` with every variable explained, and documentation covering setup, deployment, admin use, free-tier limits, manual database backup and export, and restoring a paused Supabase project.

Draft Privacy Policy and Terms must be labelled as needing legal review.

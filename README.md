# The Village Quilt

Learn everyday maths by sewing a village year.

**[See it](https://amogh-code.github.io/offline-village-tutor/)** · **[Start sewing](https://amogh-code.github.io/offline-village-tutor/play.html)** · [Product](https://amogh-code.github.io/offline-village-tutor/product.html) · [About](https://amogh-code.github.io/offline-village-tutor/about.html) · [How it's made](https://amogh-code.github.io/offline-village-tutor/made.html)

![Fifteen paces of rope do not go round the field, and the goat walks out](shots/home.jpg)

Twelve patches, one for each month: sowing, rain, a fence, a well, sharing grain, the bazaar, rotis, a loan, a tree's shadow, a scale, a tank, a dance. Each holds two sums. You sew a patch by getting them right, and you keep the quilt.

| Your number happens | It finds how you got there |
|---|---|
| ![A fence that is too short lets the goat out](shots/happen-l.webp) | ![A red cross peeled off a sum, with the slip under it](shots/peel.jpg) |

## How it works

- **Your number happens first.** Fifteen paces of rope do not go round the field, and the goat walks out.
- **A wrong answer is a clue.** Every known wrong way of working is a small program. They all run, and the one that lands on exactly your number names the slip. The 42 ways of subtracting come from 1,147 real pupils (VanLehn, 1985).
- **The next sum fits you.** A thousand imagined learners, spread the way ASER 2024 found rural children to be, vote on it. Each answer sends some of them home.
- **The rain is real.** 36 parts of India, 1901 to 2017, 4,162 full years. Your crop lives or dies on it.
- **No internet needed.** `village-quilt.html` is one small file. Pass it on by Bluetooth or a memory card.

English, Hindi and Kannada. No accounts, no tracking, and no language model: only sums.

## What it cannot tell you

- Nobody has tested whether it teaches. No child has used it in a trial.
- It is not an exam.
- It names the commonest way to reach your number. You may have gone another way.
- The crop sum leaves out canals, soil and pests, so it fails where farms are watered. Against real harvests from 1997 to 2017 the middle score was 0.32, no better than rain alone.
- The Hindi and Kannada have not been read by a native speaker yet.

## Build and test

```
npm install
npm run build     # the five pages, village-quilt.html and sw.js, from src/
npm test          # the sums, the mistakes, the rain and the words
npx http-server -p 8123 .
node test/pages.mjs                                             # every page at six screen sizes
node test/toys.mjs                                              # every toy by mouse, touch and keyboard
node tools/play.mjs http://localhost:8123/play.html phone hi    # plays a whole year in Chrome
node tools/fit.mjs                                              # every patch on twelve screen sizes
node tools/pictures.mjs                                         # takes the screenshots again
```

## Sources

- Rain: [India Meteorological Department, on data.gov.in](https://data.gov.in/resource/sub-divisional-monthly-rainfall-1901-2017)
- Wrong ways of subtracting: [VanLehn, Arithmetic Procedures Are Induced from Examples, 1985](https://apps.dtic.mil/sti/pdfs/ADA169361.pdf)
- What rural children can do: [ASER 2024](https://asercentre.org/wp-content/uploads/2022/12/India.pdf)
- Market sums and school sums: [MIT News on Banerjee and others, Nature, 2025](https://news.mit.edu/2025/study-shows-kids-use-different-math-skills-work-vs-school-0205)
- Crops and water: [FAO paper 56](https://www.fao.org/3/X0490E/X0490E00.HTM)
- Farm loans at 7% a year: [Reserve Bank of India](https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=13270&Mode=0)

Built by Amogh Sai Krishnan. [All my cool projects](https://amogh-code.github.io/). Code under the MIT License, letters under the Open Font License.

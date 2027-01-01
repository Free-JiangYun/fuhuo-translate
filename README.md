# FuHuo Translate

[Try the batching demo](https://free-jiangyun.github.io/fuhuo-mail/#translate) · Grok chat suggested a 77-character pair under a 70-character limit. I turned that mismatch into a regression test.

A Chromium extension for reading a page in two languages. It uses a model endpoint chosen by the reader and places translations alongside the original paragraphs. The reader can switch back without reloading the page.

[![Replay of the bilingual reading view with two English paragraphs and the corresponding Chinese text.](preview.png)](demo.mp4)

[Watch the 20-second demo](demo.mp4) · [Download the interactive replay](replay.html) · [Inspect the cases](cases.json)

The preview and 20-second video show the v1.0.46 test replay. I reran the same six paragraphs with **v1.0.49**. The batch boundaries and restored page matched the earlier run. To explore the v1.0.49 results, save `replay.html` with GitHub’s **Download raw file** button. Open it locally, switch the batch limit from **70** to **77**, then select **Restore original**.

## The pair that was seven characters too long

I asked Grok to create six railway paragraphs and predict how to pack them into requests. Its first answer suggested three pairs under a 70-character limit. I measured the strings. The first pair used **35 + 42 = 77** characters. The next two pairs needed 74 each.

I sent the measured lengths back to Grok, then checked its revised predictions against the extension’s batching function. The table shows how v1.0.49 groups the paragraphs before the extension schedules any requests.

| Character limit | Paragraph limit | Characters in each batch | What decided the boundary |
| ---: | ---: | --- | --- |
| 70 | 2 | 35, 42, 34, 40, 37, 37 | No adjacent pair fits |
| 77 | 6 | 77, 74, 74 | An exact fit is allowed |
| 200 | 2 | 77, 74, 74 | Two paragraphs fill the count limit |

The examples use English text. Counts use JavaScript string length, with no separators, and exclude prompts and surrounding context.

## From page to translation and back

1. A content script identifies text blocks and gives each one an ID. Code and form inputs can stay untouched.
2. The background worker groups blocks for translation. It supplies neighboring text as context separately so that the model can see what came before and after.
3. The content script matches each translation to its block. In the bilingual sample, it inserts a sibling element. **Restore original** removes those elements.

I ran the extension’s rendering and restore functions in a local DOM test with six fixed Chinese translations. All six appeared alongside the correct paragraphs. After restoration, the same six original node objects remained in order and no translation spans remained.

## Check the evidence

```sh
node verify.mjs
```

This independent checker uses Node.js 18+ with no packages. It rejects the first proposal, checks each boundary and verifies that all six indices appear exactly once and in order. It also checks the recorded context and restore results. Supply another JSON file as the first argument to test a new observation.

The replay uses synthetic paragraphs and fixed translations. The run covered batching and DOM changes in a simulated page. It did not measure a live model or browser layout. The extension source, credentials and browsing data stay private.

[More work by Free-JiangYun](https://github.com/Free-JiangYun)

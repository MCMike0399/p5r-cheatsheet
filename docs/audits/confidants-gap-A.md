# Confidant Dialogue Gap Audit – Group A

**Scope:** Ann Takamaki, Chihaya Mifuine, Futaba Sakura, Goro Akechi, Haru Okumura, Hifumi Togo, Ichiko Ohya, Kasumi Yoshizawa, Makoto Nijima, Munehisa Iwai.

**Summary of gaps found per confidant:**

| Confidant | Gap rows |
|-----------|----------|
| Ann Takamaki | 4 |
| Chihaya Mifuine | 3 |
| Futaba Sakura | 4 |
| Goro Akechi | 4 |
| Haru Okumura | 9 |
| Hifumi Togo | 3 |
| Ichiko Ohya | 2 |
| Kasumi Yoshizawa | 4 |
| Makoto Nijima | 6 |
| Munehisa Iwai | 2 |

---

## Ann Takamaki

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|------|------------|-------------------|-------------------------|--------|----------|
| Rank 1 | Missing rank | Not present | Full Rank 1 dialogue (Ryuji prompt + 3 answers, all 0) | Megami Tensei Wiki | high |
| Rank 10 | Missing branch | Only `Rank MAX(ROMANCE)` present | `Rank 10 (Friendship)` branch exists with 7 prompts | Megami Tensei Wiki | high |
| Rank 9 | Wrong point values | Followup: `Of course.+2`, `I'm yours forever.+2`, `That's up to you.+0` | `Of course.+0`, `I'm yours forever.+3`, `That's up to you.+0` | Megami Tensei Wiki | med |
| Rank MAX(ROMANCE) | Wrong/missing choice text | Response 4: `Anything for you.+3` | `Ask me anything.+3` (the friendship/romance canonical choice) | Megami Tensei Wiki | med |

## Chihaya Mifuine

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|------|------------|-------------------|-------------------------|--------|----------|
| Rank 2 | Missing point values | Response 1 first two choices have no `+N`; Response 2 first/third have no `+N` | `Suggest she gives up. +0` (repeats); `Change her boss's heart. +0` (repeats); `Hrahhh! +0` (repeats); `Fight the power! +0` (repeats) | Megami Tensei Wiki / DualShockers | low |
| Rank 3 | Missing point values | Response 1 first/third have no `+N`; Response 2 second/third have no `+N` | `Go for the money. +0` (repeats); `Chase a promotion. +0` (repeats); `Marriage kills individuality. +0` (repeats); `She'll be sad if you break it off. +0` (repeats) | Megami Tensei Wiki / DualShockers | low |
| Rank MAX(ROMANCE) | Missing branch | Only romance MAX present | `Rank 10 (Friendship)` branch exists with 5 prompts | Megami Tensei Wiki | high |

## Futaba Sakura

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|------|------------|-------------------|-------------------------|--------|----------|
| Rank 1 | Missing rank | Not present | Full Rank 1 dialogue (Morgana/police/"remora" prompts, all 0) | Megami Tensei Wiki | high |
| Rank 10 | Missing branch | Only `Rank MAX(ROMANCE)` present | `Rank 10 (Friendship)` branch exists with 9 prompts | Megami Tensei Wiki | high |
| Rank 9 | Missing platonic branch | Only romance follow-up shown after `Because we’re teammates. +0END` | Platonic path continues with `A true friend.+2`, `A partner.+2`, `A key item.+2` | Megami Tensei Wiki | high |
| Rank 2 | Malformed value | `Can you tell me again?Repeat Response` | `Can you tell me again? +0` (repeats prompt) | Megami Tensei Wiki | low |

## Goro Akechi

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|------|------------|-------------------|-------------------------|--------|----------|
| Rank 1 | Missing rank | Not present | Full Rank 1 dialogue (two prompts, all 0) | Megami Tensei Wiki | high |
| Rank 3 | Missing point value | Followup: `I can always dress you up again.` (no `+N`) | `I can always dress you up again. +0` | Megami Tensei Wiki | low |
| Rank 7 | Typo/wrong choice text | Response 5: `Wnat to join us? +0` | `You want to join us? +0` | Megami Tensei Wiki | low |
| Rank 10 | Missing choices | `Rank 9 - MAX` has empty responses | Rank 10 has `You better deliver your promise. +0`, `I'll hold on to your glove. +0` | Megami Tensei Wiki | med |

## Haru Okumura

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|------|------------|-------------------|-------------------------|--------|----------|
| Rank 2 | Wrong point values | `You like coffee? +3`; `This is a complex issue. +3`; `Maybe you should fire him. +3`; `Moonlight Carrot. +3`; `Sun Tomato. +3` | `You like coffee? +2`; `This is a complex issue. +2`; `Maybe you should fire him. +2`; `Moonlight Carrot. +2`; `Sun Tomato. +2` | Megami Tensei Wiki | med |
| Rank 3 | Wrong point values | `"I don’t want to go with you." +3`; `I have. +3`; `Too many times to count. +3` | `"I don’t want to go with you." +2`; `I have. +2`; `Too many times to count. +2` | Megami Tensei Wiki | med |
| Rank 5 | Wrong point values | `Trust no one. +3`; `There has to be another way. +3`; `That doesn’t matter now. +3`; `Pinch yourself. +3` | `Trust no one. +2`; `There has to be another way. +2`; `That doesn’t matter now. +2`; `Pinch yourself. +2` | Megami Tensei Wiki | med |
| Rank 6 | Wrong point values | `You’re so studious. +3`; `I had no idea. +3`; `You can talk to me anytime. +3`; `Let him say what he wants. +3` | `You’re so studious. +2`; `I had no idea. +2`; `You can talk to me anytime. +2`; `Let him say what he wants. +2` | Megami Tensei Wiki | med |
| Rank 7 | Wrong point values + typo | `That sounds really tough… +3`; `I'll always have your back. +3`; `Response3` key misspelled | `That sounds really tough… +2`; `I'll always have your back. +2`; key should be `Response 3` | Megami Tensei Wiki | med |
| Rank 8 | Wrong point values | `He might not like it. +3`; `Are you sure you can do that? +3`; `It's in your nature to nurture. +3`; `I want some too. +3` | `He might not like it. +0`; `Are you sure you can do that? +2`; `It's in your nature to nurture. +2`; `I want some too. +2` | Megami Tensei Wiki | med |
| Rank 9 | Wrong point values + missing platonic label | `It’ll be fine. +3`; `I wanted to hear your voice. +3`; `I miss you. +3`; `He saw us as good friends. +0` lacks platonic tag | `It’ll be fine. +2`; `I wanted to hear your voice. +2`; `I miss you. +2`; label should be `Platonic` | Megami Tensei Wiki | med |
| Rank MAX(ROMANCE) | Wrong point values | `This won’t be easy. +3`; `It all comes down to flavor. +3`; `Don’t deny yourself. +3` | `This won’t be easy. +2`; `It all comes down to flavor. +2`; `Don’t deny yourself. +2` | Megami Tensei Wiki | med |
| Rank 10 | Missing branch | Only `Rank MAX(ROMANCE)` present | `Rank 10 (Friendship)` branch exists with 6 prompts | Megami Tensei Wiki | high |

## Hifumi Togo

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|------|------------|-------------------|-------------------------|--------|----------|
| Rank 1 | Wrong point values | Followup: `Sure. +1`; `I guess we can. +1`; `Lucky me. +2` | `Sure. +2`; `I guess we can. +2`; `Lucky me. +3` | Megami Tensei Wiki | med |
| Rank 7 / Rank 9 | Typo | `Give it all you go. +2` | `Give it all you got. +2` | Megami Tensei Wiki | low |
| Rank MAX(ROMANCE) | Missing branch | Only romance MAX present | `Rank 10 (Friendship)` branch exists with 5 prompts | Megami Tensei Wiki | high |

## Ichiko Ohya

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|------|------------|-------------------|-------------------------|--------|----------|
| Rank 1 | Missing prompts | JSON only stores the final follow-up (`Thanks +0`, `Sounds like a good time. +0`, `Doing what? +0`) | Missing the four earlier prompts: falling-in-love, information, something fishy, deal (all 0) | Megami Tensei Wiki | high |
| Rank MAX(ROMANCE) | Missing branch | Only romance MAX present | `Rank 10 (Friendship)` branch exists with 5 prompts | Megami Tensei Wiki | high |

## Kasumi Yoshizawa

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|------|------------|-------------------|-------------------------|--------|----------|
| Rank 1 | Missing rank | Not present | Full Rank 1 introduction dialogue (multiple prompts, all 0) | Megami Tensei Wiki | high |
| Rank 5.5 | Missing rank/event | Not present | Story event on January 9 with 8 dialogue choices (all 0) | Megami Tensei Wiki | high |
| Rank 4 | Formatting error | `Do they suit your dad, though? =0` | `Do they suit your dad, though? +0` | Megami Tensei Wiki | low |
| Rank MAX(ROMANCE) | Missing branch | Only romance MAX present | `Rank 10 (Friendship)` branch exists with 8 prompts | Megami Tensei Wiki | high |

## Makoto Nijima

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|------|------------|-------------------|-------------------------|--------|----------|
| Rank 1 | Missing prompts + wrong points | Only Followup stored: `Let's go again sometime. +2`, `It's a new you. +1`, `The red-light district next +3` | Missing 9 earlier prompts; Followup should be `Let's go again sometime. +3`, `It's a new you. +3`, `The red-light district next? +3` | Megami Tensei Wiki | high |
| Rank 7 | Wrong point value + typo | `Was it tough without him?? +3`; `Response3` key misspelled | `Was it tough without him? +2`; key should be `Response 3` | Megami Tensei Wiki | med |
| Rank 7 | Typo | Followup: `Of course.. +2` | `Of course. +2` | Megami Tensei Wiki | low |
| Rank 9 | Wrong point value | Response 3: `That was the right move. +2` | `That was the right move. +3` | Megami Tensei Wiki | med |
| Rank 9 | Wrong point value + missing choice text | Followup: `No big deal. +2` | Choice should be `You could always slap me too. / No big deal. +0` | Megami Tensei Wiki | med |
| Rank MAX(ROMANCE) | Missing branch | Only romance MAX present | `Rank 10 (Friendship)` branch exists with 6 prompts | Megami Tensei Wiki | high |

## Munehisa Iwai

| Rank | Issue type | Current (in JSON) | Correct (choice → +pts) | Source | Severity |
|------|------------|-------------------|-------------------------|--------|----------|
| Rank 1 | Missing prompts + wrong point | Only Followup stored: `Leave it to me. +1`, `As long as it's safe... +1`, `So what's my first job? +3` | Missing 4 earlier prompts; Followup should be `Leave it to me. +2`, `As long as it's safe... +1`, `So what's my first job? +3` | Megami Tensei Wiki / DualShockers | high |
| Rank 2 | Missing prompts | Only 3 response groups stored | Missing the three `*cough*` prompts and their skip/non-skip choices (all 0) | Megami Tensei Wiki / DualShockers | med |

---

## Sources

- Megami Tensei Wiki – Ann Takamaki Confidant: https://megamitensei.fandom.com/wiki/Confidant/Ann_Takamaki
- Megami Tensei Wiki – Chihaya Mifuine Confidant: https://megamitensei.fandom.com/wiki/Confidant/Chihaya_Mifune
- Megami Tensei Wiki – Futaba Sakura Confidant: https://megamitensei.fandom.com/wiki/Confidant/Futaba_Sakura
- Megami Tensei Wiki – Goro Akechi Confidant: https://megamitensei.fandom.com/wiki/Confidant/Goro_Akechi
- Megami Tensei Wiki – Haru Okumura Confidant: https://megamitensei.fandom.com/wiki/Confidant/Haru_Okumura
- Megami Tensei Wiki – Hifumi Togo Confidant: https://megamitensei.fandom.com/wiki/Confidant/Hifumi_Togo
- Megami Tensei Wiki – Ichiko Ohya Confidant: https://megamitensei.fandom.com/wiki/Confidant/Ichiko_Ohya
- Megami Tensei Wiki – Sumire Yoshizawa Confidant: https://megamitensei.fandom.com/wiki/Confidant/Sumire_Yoshizawa
- Megami Tensei Wiki – Makoto Niijima Confidant: https://megamitensei.fandom.com/wiki/Confidant/Makoto_Niijima
- Megami Tensei Wiki – Munehisa Iwai Confidant: https://megamitensei.fandom.com/wiki/Confidant/Munehisa_Iwai
- DualShockers – Chihaya Mifuine Confidant Guide (cross-check): https://www.dualshockers.com/persona-5-royal-chihaya-confidant-guide/
- DualShockers – Munehisa Iwai Confidant Guide (cross-check): https://www.dualshockers.com/persona-5-royal-iwai-guide/

**Note:** Point values are compared against the canonical “with matching Persona” (W) values from the cited Royal guides. All gaps listed are present in the current `origin/redesign` data as of this audit; no `src/data/confidants/*.json` files were modified.

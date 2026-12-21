---
title: lose-it-loses
date: 2026-12-21
---

I wrote [this article](/p/2026-02-07-why-my-ai-food-logger-lost-out-to-lose-it-and-what-i-believe-it-means-for-the-future-of-apps.html) at the start of the year arguing that standalone apps with familiar interfaces like LoseIt! would continue to exist in the face of AI. Just ~6 months later, I was proven wrong.

I have myself deleted LoseIt and instead speak or text an AI agent (currently chatGPT Dots) which writes to a google sheet. Here is what I wrote and why I got it wrong:

> "For a few days, I was logging food from my terminal, though this could just as easily be Gemini/ChatGPT/Claude in the web browser or their apps." and the related line "Interaction Cost: The time and effort to perform a task. For frequent actions like food logging, the "cost" of typing a precise command will always be higher than the "cost" of tapping a large, familiar button. Low-cost wins for high-frequency habits."

That is what late 2026 consumer AI assistants are. And that simple fact turns out to be a game changer.

> "Tapping the Lose It! icon instantly puts me in "food logging mode." My CLI, however, lives in the same window where I'm debugging code or manipulating some local files. The mental context switch felt surprisingly heavy." AND the related line later in the post: "Cognitive Load & Context Switching: My brain is already juggling work, family, and hobbies. Manually switching a CLI from "developer" to "nutritionist" every time I wanted to log food was exhausting. Dedicated apps eliminate this mental friction."

No the mental context switch is not heavy. Once you accept that one chat window with an assistant can take in all of your thoughts, it is in fact a huge mental context switch to open a dedicated app.

> "Click, Swipe & Tap vs. Type: Logging in Lose It! is a symphony of quick taps, barcode scans, and intuitive selections. My CLI demanded specific trigger words ("log meal A, B, C items") and zero typos."

This was a design mistake by me. I should have made my CLI logger accept english not pseudocode

> "Quick Actions Go Headless: The "easiest" parts of an app—the quick log ("Hey Gemini, I just ate two eggs") or the quick view ("Siri, how many calories do I have left?")—will become available directly in generalized chat apps. These will likely be powered by APIs connecting to specialized services (think of Lose It! as a "headless" calorie brain)."

I almost got this right. Except the need for a 'headless' calorie brain. Its all inside the training data, and google sheets is a fantastic personal backend.

> "Performance Physics: While generative UIs might eventually be able to create interfaces on the fly, they will always be slower than precompiled, natively optimized code and interfaces. For critical, high-frequency tasks, that time difference matters."

No user wants to look at a UI. Therefore, there is no need to generate one.

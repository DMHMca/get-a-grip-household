# First, ask Gemini how to do this

Copy everything between the two lines below into Gemini as your first message. Do not send the shooting script yet. Gemini's answer tells us which product and which method to use. Bring its answer back to Claude Code afterwards, because the method decides what Claude records and what Gemini produces.

A note on the product name: I do not recognise "Gemini Neon" and cannot check it from here, so the message below asks Gemini to name the right Google tool for the job instead of assuming one.

----------------------------------------------------------------------

I need a short instructional video for a phone app, made from a shooting script that I will give you after this message. First I want your advice on how and with which tool to make it, before I send the script.

THE JOB. A tutorial of about 8 to 9 minutes for one person (my daughter), who is quick but busy and will probably watch it on a phone on a train, often with the sound off. It shows an Android phone app called "Get a grip": which buttons to press, in what order, and what each does. It has three parts: what has changed (a redesign and some new features), how she now enters and assigns tasks directly from the phone, and a refresher of the whole app.

THE HARD REQUIREMENTS.
1. Every button, label and screen in the video must be exactly what the app really shows. I cannot accept a model that invents plausible-looking app screens, garbled button text, or buttons that do not exist.
2. A visible pointer or tap marker on the screen showing what is being pressed at that moment, with a highlight ring around the control, plus a short on-screen label such as "Tap + to add a task".
3. A spoken British English voice-over that matches what is on screen.
4. Burned-in subtitles that are readable with the sound off, and also a separate subtitle file (SRT).
5. Vertical 9:16 (1080 by 1920), suitable for a phone.
6. The app has no real data in the video: all names and tasks are invented.

WHAT I CAN SUPPLY. (a) A shooting script, scene by scene, with the exact action, the exact button labels, the narration and the subtitle text for each scene. (b) Screen recordings of the real app, which can be made automatically by a script so they are accurate and repeatable, with tap markers drawn on them. (c) A list of every on-screen label.

WHAT I NEED FROM YOU.
1. Which Google product or model is the right one for this, and which are the wrong ones? In particular, can a text-to-video model such as Veo be trusted to reproduce a real app's screens exactly, or should it only be used for things like an opening title or background? Say plainly if you are not sure.
2. Is the better method to record the real app's screen and have you add the voice-over, subtitles, titles and pointer emphasis, rather than generating the video from text? If so, which tool does that, and what does it accept as input (a video file, a script, both)? What are its limits on length, resolution and number of clips?
3. Can you take a screen recording plus my script and produce the voice-over audio, an SRT subtitle file and burned-in subtitles? Which voices are available in British English, and can I choose a calm, friendly one?
4. What exactly should I give you for the best result: file formats, how the clips should be named and cut, how to mark the pointer and timing, and whether scene-by-scene prompts work better than one long prompt?
5. How would you check that the finished video matches the real app, and where does that need a human?
6. Give me a step-by-step workflow with the product names, in order, including anything I need to switch on, any plan or subscription it needs, and roughly how many attempts to expect.

Please be honest about anything you cannot do or that is only partly available to me. Short, practical answers, in British English.

----------------------------------------------------------------------

## What to do with Gemini's answer

Paste its answer back to Claude Code. Claude Code can record the silent screen clips itself (a script drives the real app with invented data, draws a tap marker and a highlight ring, and saves vertical video), so Gemini does not have to guess what the app looks like. What Claude Code cannot do well is voice acting and judging pacing by ear, so those go to Gemini. The shooting script in `02-shooting-script.md` is written so that either side can work from it.

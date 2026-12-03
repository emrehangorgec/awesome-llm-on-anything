# Awesome LLM on Anything [![Awesome](https://awesome.re/badge.svg)](https://awesome.re)

![Awesome LLM on Anything](assets/cover.png)

> Language models running locally on hardware that has no business running them.

Retro PCs, game consoles, handhelds, microcontrollers. If it has a CPU and someone got tokens out of it, it belongs here.

**The one rule:** inference must run **on the device itself**, on real hardware. Devices that only talk to a model elsewhere go in *Thin clients*. Ports shown only in an emulator go in *Emulator only*.

**Seen one we're missing?** [Paste a link](https://github.com/emrehangorgec/awesome-llm-on-anything/issues/new?template=new-port.yml), we fill in the rest.

**About the speeds:** every number is what the port's author reported, linked to its source. Nobody here re-benchmarked them. Models, quantization and tokenizers differ between rows, so treat speeds as flavor, not a ranking. `?` means no speed is recorded in this list yet.

## Contents

- [Retro computers](#retro-computers)
- [Consoles and handhelds](#consoles-and-handhelds)
- [Microcontrollers](#microcontrollers)
- [Phones](#phones)
- [E-readers](#e-readers)
- [Wearables](#wearables)
- [FPGAs](#fpgas)
- [Emulator only](#emulator-only)
- [Thin clients](#thin-clients)
- [Extremes](#extremes)
- [Wanted](#wanted)
- [Foundations](#foundations)
- [Related](#related)

## Retro computers

| Device                                                                      | Model                               | Reported speed                                 | Project                                                                                                                                        |
| --------------------------------------------------------------------------- | ----------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Commodore 64 with 2MB REU                                                   | stories260K                         | ~1 token per 8 min (author estimate)           | [llama2.c64](https://github.com/ytmytm/llama2.c64)                                                                                             |
| 486 DX2 66 MHz, 32MB RAM, DOS 6.22                                          | stories260K                         | 2.08 tok/s                                     | [dosllam2](https://github.com/yeokm1/dosllam2) · [write-up](https://yeokhengmeng.com/2025/04/llama2-llm-on-dos/)                               |
| Pentium II, 128MB RAM, Windows 98                                           | stories260K / stories15M            | 39.31 / 1.03 tok/s                             | [llama98.c](https://github.com/exo-explore/llama98.c) · [write-up](https://blog.exolabs.net/day-4/)                                            |
| iMac G3 Rev B (1998), 233 MHz PowerPC 750, 32MB RAM, `Mac OS 8.5`           | stories260K, FP32                   | ?                                              | [imac-llm](https://github.com/maddiedreese/imac-llm)                                                                                           |
| PowerBook G4 Titanium (2002), 1 GHz, 1GB RAM, OS 9.2.2, flash IDE drive     | GPT-2 124M / TinyLlama 1.1B, Q8     | 1.45 / 0.10 tok/s (TinyLlama uses disk paging) | [MacinAI Local](https://github.com/alexhoopes/MacinAI-Local) · [write-up](https://oldapplestuff.com/blog/MacinAI-Local/)                       |
| Power Mac G5, dual 2 GHz PPC970, 8GB RAM, Leopard 10.5                      | TinyLlama 1.1B, Q4                  | ~3 to 5 tok/s (timing scope unspecified)       | [llama.cpp for PowerPC](https://github.com/Scottcjn/llama-cpp-tigerleopard#performance)                                                        |
| PowerBook G4 (2005), 1.5 GHz PowerPC 7447B, 1GB RAM                         | stories110M, precision not reported | 0.77 / 0.88 tok/s (plain C / AltiVec)          | [ullm](https://github.com/aarossig/ullm) · [write-up](https://www.theresistornetwork.com/2025/03/thinking-different-thinking-slowly-llms.html) |

## Consoles and handhelds

| Device                                                                    | Model                                                    | Reported speed                            | Project                                                                                                                                                                              |
| ------------------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Game Boy Color, Sharp SM83, 32KB WRAM, EZ-FLASH Junior                    | stories260K, Q8                                          | ~169 s/token (includes prefill)           | [gbc-transformer](https://github.com/maddiedreese/gbc-transformer#hardware-result)                                                                                                   |
| Nintendo 64, VR4300 93.75 MHz, 4 to 8MB RAM, EverDrive 64                 | Legend of Elya, 819K, quantized (precision not reported) | ?                                         | [write-up](https://elyanlabs.ai/n64-llm.html)                                                                                                                                        |
| PlayStation 2, Emotion Engine 294 MHz, 32MB RAM, weights streamed from CD | brandon-tiny-10m-instruct, Q8                            | ?                                         | [ps2-llm](https://github.com/xaskasdf/ps2-llm)                                                                                                                                       |
| PlayStation Portable                                                      | stories260K                                              | ?                                         | [llama2-psp](https://github.com/caiomadeira/llama2-psp)                                                                                                                              |
| Nintendo Wii, 88MB RAM, 729 MHz PowerPC                                   | stories15M, int8                                         | 61.9 tok/s (GPU engine), 12.7 tok/s (CPU) | [iiama2.c](https://github.com/brysontang/iiama2.c)                                                                                                                                   |
| PS Vita PCH-1000, ARM Cortex-A9 overclocked to 555 MHz                    | stories260K / stories15M                                 | ~120 / ~1.8 tok/s                         | [psvita-llm](https://github.com/callbacked/psvita-llm)                                                                                                                               |
| New Nintendo 3DS, ARM11 804 MHz with L2, Homebrew Launcher                | stories15M, Q8_0 / Q4                                    | 18.46 / 23.28 tok/s generation            | [3DS port](https://github.com/nikopoulospet/llama2.c/tree/3ds-port#3-hardware-milestones)                                                                                            |
| Nintendo Switch, Tegra X1, Switchroot Linux                               | Llama 3.2 3B Instruct, Q4_K_M                            | 3.50 tok/s generation                     | [write-up](https://nocoffei.com/?p=352)                                                                                                                                              |
| PowKiddy V90, MiyooCFW (CPU and RAM not specified in write-up)            | stories260K, precision not reported                      | ?                                         | [Tiny LLM](https://github.com/TriForceX/MiyooCFW/wiki/Tiny-LLM)                                                                                                                      |
| Xbox Series S, Developer Mode, 6 CPU threads, 311 MiB peak RAM            | LFM2.5-350M, Q4_0 QAD                                    | 98.3 tok/s decode (v1.12.0, median of 3)  | [xllama](https://github.com/gianlucamazza/xllama) · [measurements](https://github.com/gianlucamazza/xllama/blob/ebaa84f4418617f99461ec58f063ee1c970ed7d2/README.md)                  |

Nintendo 64: the author reports running on real hardware, but the linked source repository is currently unavailable. The author withdrew earlier speed claims, so no speed is listed. The V90 write-up is credited to Ordinary_Tension5730. New 3DS inference runs on the handheld; WiFi only carries the generated output to a laptop. Xbox measurements are for Series S only; Series X is untested.

## Microcontrollers

| Device                                                                         | Model                    | Reported speed                         | Project                                                                                                                                                |
| ------------------------------------------------------------------------------ | ------------------------ | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| NUCLEO-H7A3ZI-Q, STM32H7A3 at 280 MHz, ~1.4MB RAM, 2MB internal flash          | stories260K, FP32        | up to ~87 tok/s, including UART output | [EmbedLlama](https://github.com/schuhandreas/embedllama-stm32h7a3#performance)                                                                         |
| ESP32-S3 with 2MB PSRAM                                                        | stories260K              | 19.13 tok/s                            | [esp32-llm](https://github.com/DaveBben/esp32-llm)                                                                                                     |
| ESP32-S3 DevKitC-1 N16R8, dual-core 240 MHz, 16MB flash, 8MB PSRAM             | stories15M (15.2M), INT4 | ~2.54 to 2.96 tok/s generation         | [NanoMind-S3](https://github.com/imFARSI/NanoMind-S3) · [measurements and demo](https://github.com/imFARSI/NanoMind-S3#-speed--performance-benchmarks) |
| Four ESP32 boards, with and without PSRAM                                      | 260K, FP32               | 2.32 to 22.00 tok/s                    | [ESP32-Tiny-LLM](https://github.com/Circuit-Digest/ESP32-Tiny-LLM)                                                                                     |
| Raspberry Pi Pico (RP2040)                                                     | stories260K              | ?                                      | [picollama260k](https://github.com/tarelerulz/pico-experiments/tree/main/picollama260k)                                                                |
| RP2350 board with 16MB flash and 8MB PSRAM (standard Pico 2 boards won't work) | bundled 14MB model       | ~850 ms per token                      | [PicoLlama](https://github.com/earlephilhower/PicoLlama)                                                                                               |

## Phones

| Device                                                           | Model                                 | Reported speed | Project                                                             |
| ---------------------------------------------------------------- | ------------------------------------- | -------------- | ------------------------------------------------------------------- |
| iPhone 5, Apple A6 (2 cores), 1GB RAM, iOS 10.3.4, Mobile Safari | stories15M, int8, output layer pruned | 11.7 tok/s     | [llm-on-iphone5](https://github.com/sozdogan803-web/llm-on-iphone5) |

iPhone 5: plain ES5 JavaScript in the browser, no WebAssembly and no native app. A PC serves the page and the 18MB model once; inference then runs on the phone.

## E-readers

| Device                                                | Model                     | Reported speed               | Project                                                                                                                              |
| ----------------------------------------------------- | ------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Kindle Paperwhite 3, Cortex-A9, 512MB RAM, jailbroken | SmolLM2 135M / 360M, Q4_0 | 1.71 / 0.73 tok/s generation | [Inkwell](https://github.com/pragyaangaur/Inkwell) · [benchmarks](https://github.com/pragyaangaur/Inkwell#things-learned-on-the-way) |

## Wearables

| Device                                                       | Model                         | Reported speed | Project                                            |
| ------------------------------------------------------------ | ----------------------------- | -------------- | -------------------------------------------------- |
| Google Pixel Watch 3, Wear OS 5, 32 bit ARM, ~0.5GB free RAM | SmolLM2-360M-Instruct, Q4_K_M | ~1 to 4 tok/s  | [wear-llm](https://github.com/mkornreich/wear-llm) |

## FPGAs

| Device                                                   | Model                                  | Reported speed                | Project                                                                                                                                                                                               |
| -------------------------------------------------------- | -------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Xilinx KV260, 4GB PS RAM for weights                     | LLaMA2-7B, AWQ 4-bit                   | ~5 tok/s decoding             | [llama-fpga](https://github.com/adamgallas/llama-fpga) · [performance and demos](https://github.com/adamgallas/llama-fpga#performance)                                                                |
| Sipeed Tang Nano 20K, weights in onboard SDRAM, 40.5 MHz | stories15M, W4A4/KV4, 64 token context | 10.52 tok/s delivered to HDMI | [stories15m-tang-nano20k](https://github.com/ayushkumar1808/stories15m-tang-nano20k) · [hardware notes](https://github.com/ayushkumar1808/stories15m-tang-nano20k/blob/main/docs/w4a4kv4-hardware.md) |

KV260: the author reports decoding speed only. Prompt processing reuses the decode accelerator token by token; the reported speed is not an end-to-end measurement.

Tang Nano 20K: FPGA logic runs the whole transformer, while a host computer loads the model, tokenizes the prompt and decodes token IDs for display.

## Emulator only

Real ports, but so far only shown running in an emulator. Moves to the tables above once someone runs it on real hardware.

- [llama2c_Dreamcast](https://github.com/gameblabla/llama2c_Dreamcast) - A Sega Dreamcast port running TinyStories (262K parameters, precision not reported). The author reports 30 to 50 tok/s in Flycast and says it has only been tested in the emulator ([source](https://www.dreamcast-talk.com/forum/viewtopic.php?t=18090)).
- [semu-c64](https://github.com/trholding/semu-c64) - A RISC-V emulator running on the C64, running llama2.c with a 240K 8 bit model. Shown in VICE at ~3000% warp: about 25 minutes for two tokens.

## Thin clients

The model runs elsewhere, but the device is still delightfully wrong.

- [doschgpt](https://github.com/yeokm1/doschgpt) - ChatGPT, Hugging Face and Ollama client for DOS, with Sound Blaster text to speech.
- [Ti83_LLM_ESP32](https://github.com/MostlyFunctionalEngineering/Ti83_LLM_ESP32) - A TI-83 calculator talking to an online LLM through an ESP32.

## Extremes

Not a benchmark, just an extreme example from the list.

- 🐢 **Slowest:** Commodore 64, about one token every 8 minutes. The first visible word shows up after roughly 16 minutes.

## Wanted

We haven't found a documented on-device port for these yet. If one exists, or you build one, tell us (see Contributing below).

- Game Boy / Game Boy Advance
- Graphing calculator (inference on the calculator itself)

## Foundations

- [llama2.c](https://github.com/karpathy/llama2.c) - Karpathy's single file C inference. Almost every tiny port above starts here.
- [llama.cpp](https://github.com/ggml-org/llama.cpp) - The engine behind most ports to bigger hardware.

## Related

- [Can It Run AI?](https://elyanlabs.ai/can-it-run-ai.html) - A museum style catalog of AI and local compute on vintage hardware, with evidence links.

## Contributing

Got a model running on a toaster? Two ways in.

**No Git needed:** [share a port](https://github.com/emrehangorgec/awesome-llm-on-anything/issues/new/choose) by pasting one link. We fill in the details, add the row and credit you.

**Open a PR:** read [CONTRIBUTING.md](CONTRIBUTING.md) and add one row.

Missing a speed or spotted a wrong number? [Fix an entry](https://github.com/emrehangorgec/awesome-llm-on-anything/issues/new?template=update-entry.yml). Only have a rumor? Drop it in the [tips thread](https://github.com/emrehangorgec/awesome-llm-on-anything/discussions/6).

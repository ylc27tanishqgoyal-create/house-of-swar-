# Audio Assets — PLACEHOLDER

This directory contains placeholder slots for audio assets.

## Required Files

Place these audio files here when available:

| File | Description | Recommended Source |
|------|-------------|-------------------|
| `rain-ambient.mp3` | Continuous ambient rain sound, 60–120s loop | Record actual rain or use Freesound.org |
| `birds-distant.mp3` | Very distant birds, occasional chirps, 60–90s loop | Field recording |
| `wind-subtle.mp3` | Barely audible wind, for courtyard atmosphere | Field recording |

## Specifications

- **Format**: MP3 (primary) + OGG (fallback recommended)
- **Bitrate**: 128kbps sufficient for ambient loops
- **Loop points**: Files should be able to loop seamlessly
- **Volume**: Master at -18 dBFS (code adjusts per-track volume)

## Silence Fallback

The `AmbientAudio` component gracefully handles missing files —
the experience runs without audio if files are absent.

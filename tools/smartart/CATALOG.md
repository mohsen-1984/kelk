# SmartArt reference decks

## The idea

Kelk's PowerPoint export writes a diagram slide as PowerPoint's own **SmartArt** wherever it can, so the person who
opens the deck can edit it by hand: add or remove an item and the graphic lays itself out again, or pick another
layout from PowerPoint's gallery. A SmartArt graphic in a .pptx carries the definition of its layout
(`ppt/diagrams/layoutN.xml`) next to its data, and PowerPoint draws the graphic from that definition when it opens
the file. So for every Office layout Kelk writes, it needs that layout's definition exactly as PowerPoint writes it.

The decks in this folder were made in PowerPoint (Office LTSC Professional Plus 2024, English interface): one deck
for each category of the *Choose a SmartArt Graphic* gallery, one slide for each layout, in the gallery's own order,
with PowerPoint's placeholder text only.

## Why they are kept

- **The source of the definitions.** When a layout is added to Kelk, its definition is taken from these decks, not
  written by hand or from memory. The layouts Kelk has used since 3.10.0 came from the test documents of the Open XML
  SDK; these decks cover the whole gallery, the newer layouts included.
- **A reference to look at.** Open a deck in PowerPoint to see a layout with its placeholder text, compare it with
  Kelk's output, and choose which layout suits a slide form.
- **The facts a deck needs.** Each layout's id (`uniqueId`, written as `loTypeId` in the data) and its category
  (`loCatId`), and the size its definition adds to a deck.
- **Which layouts are new.** Ids under `2024/` and `2026/` belong to recent PowerPoint versions. Older versions
  (Office 2016/2019, older PowerPoint for Mac) may not know them, so each one needs its own check before Kelk uses it.

## How it relates to the PowerPoint builder

| File | Role |
|---|---|
| `lib/pptx/smart-art.js` | Picks the graphic from the slide's content and writes its data |
| `lib/pptx/smart-art-parts.js` | Generated from [Kelk's layouts](#kelks-layouts) and [Kelk's styles](#kelks-styles) below: their definitions, unchanged, and facts |
| `lib/pptx/smart-art-tree.js` | The presentation tree of a graphic, generated from its definition |
| `tools/smartart/*.pptx` | These decks: where a new Office definition is taken from |

The decks are build input only: Kelk never loads them, and they are not in the app's zip (`tools/` is left out).
A definition goes from a deck into `smart-art-parts.js` unchanged; Kelk has no definitions of its own since 3.14.0.

## Notes

- **All** in the gallery is not a category: it lists every layout. Many layouts appear in more than one category;
  the *Also in* column names the other places, so a layout is counted once when choosing.
- *Id* drops the prefix `urn:microsoft.com/office/officeart/`.
- *Definition* is the size of the layout's definition as PowerPoint writes it: what a deck using it grows by, and
  what `smart-art-parts.js` would carry.
- *Kelk* says which layouts Kelk writes (3.14.0): **yes** — Kelk picks it from the slide's form; **named** — written
  when the deck names it. Kelk writes Office's definitions only.
- Names follow PowerPoint's gallery. Descriptions are PowerPoint's own gallery text (© Microsoft, see
  `THIRD-PARTY-NOTICES.md`).
- The decks carry no personal metadata: the author, *last modified by* and the change history were removed.

## Kelk's layouts

The 30 layouts Kelk writes (3.14.0, decision record [0015](../../docs/decisions/0015-smartart-definitions.md)): the
source `tools/build/build-smartart.js` builds `lib/pptx/smart-art-parts.js` from — each definition copied unchanged from
these decks, with the facts below. Kelk picks one from a slide's form and its content's pattern, or the deck names it
(`<!-- layout: Vertical Block List -->`, any case). The build also measures, in each layout's deck, the text boxes
PowerPoint drew (the drawing part), which the builder uses to size the text (`lib/docs/SLIDES.md`, SmartArt).

**Patterns**: **L1** items only · **L2** a label and one detail (`**Label** — detail`) · **L2+** a label with
sub-items · **P** an icon or picture per item (`:icon-name:` before the label) · **T** a tree (nested items) · **C** a
center and items (one item with its items under it) · **N** a fixed count. A layout of L2+ takes L2 and L1 content too,
and L2 takes L1. Content the layout cannot hold — another pattern, too few or too many items — falls back to the *form*
with a slide-check note.

*Form*: the slide form drawn when SmartArt is off, in the preview, and when the content does not fit. *Status*:
**auto** — Kelk picks it from the content; **named** — written when the deck names it. *Collides* marks a gallery name
that is already a form's own reading: the form wins (`pyramid list` is the pyramid form with its `list` word, the same
graphic). A form name itself always wins over a gallery name.

| Layout | Id | Pattern | Items | Orientation | Form | Status | Prompt line |
|---|---|---|---|---|---|---|---|
| Basic Block List | `2005/8/layout/default` | L2+ | 2–9 | grid | cards | auto | blocks in rows; each item's detail or sub-items inside its block |
| Basic Chevron Process | `2005/8/layout/chevron1` | L2+ | 2–7 | horizontal | process | auto | chevrons left to right; details under each |
| Basic Cycle | `2005/8/layout/cycle2` | L1 | 3–8 | circular | cycle | auto | items in a circle with arrows between them |
| Basic Pyramid | `2005/8/layout/pyramid1` | L1 | 2–6 | vertical | pyramid | auto | levels of a pyramid, the first on top |
| Pyramid List | `2005/8/layout/pyramid2` | L2 | 2–6 | vertical | pyramid | auto, collides | a pyramid with a labeled box per level |
| Organization Chart | `2005/8/layout/orgChart1` | T | 2–30 | top-down | hierarchy | auto | a tree of boxes from one top item |
| Name and Title Organization Chart | `2008/layout/NameandTitleOrganizationalChart` | T | 2–30 | top-down | hierarchy | auto | an organization chart, each box a **Name** — title |
| Small Dots Horizontal | `2026/layout/SmallDotsHorizontal` | L2 | 3–10 | horizontal | timeline | auto | dated events on a line: **Date** — event |
| Small Dots Vertical | `2026/layout/SmallDotsVertical` | L2 | 3–10 | vertical | timeline | auto | the same, top to bottom |
| Numbered Dots Horizontal | `2026/layout/NumberedDotsHorizontal` | L2 | 3–8 | horizontal | steps | auto | numbered steps on a line |
| Numbered Dots Vertical | `2026/layout/NumberedDotsVertical` | L2 | 3–8 | vertical | steps | auto | numbered steps, top to bottom |
| Basic Timeline | `2005/8/layout/hProcess11` | L2 | 3–12 | horizontal | timeline | auto | many dated events on an arrow |
| Vertical Bullet List | `2005/8/layout/vList2` | L2+ | 2–6 | vertical | cards | named | a bar per label, its points under it |
| Vertical Block List | `2005/8/layout/vList5` | L2+ | 2–6 | vertical | cards | named | a label block beside each item's points |
| Horizontal Bullet List | `2005/8/layout/hList1` | L2+ | 2–5 | horizontal | cards | named | columns, a heading over each column's points |
| Vertical Chevron List | `2005/8/layout/chevron2` | L2+ | 2–6 | vertical | process | named | chevrons top to bottom, the points beside each |
| Numbered Title List | `2024/layout/NumberedTitleList#1` | L2 | 2–6 | vertical | agenda | named | numbered titles with a line of text each |
| Grouped List | `2005/8/layout/lProcess2` | L2+ | 2–4 | horizontal | cards | named | columns of boxes: a heading and many items each |
| Icon Circle Label List | `2024/layout/IconCircleLabelList` | P | 2–6 | horizontal | cards | auto | an icon in a circle over each label |
| Horizontal Picture List | `2005/8/layout/pList2` | P | 2–5 | horizontal | cards | auto | a picture over each item and its detail |
| Vertical Picture List | `2005/8/layout/vList4` | P | 2–5 | vertical | cards | named | a picture beside each item and its detail |
| Inverted Pyramid | `2005/8/layout/pyramid3` | L1 | 2–6 | vertical | funnel | named | levels narrowing downward |
| Horizontal Hierarchy | `2005/8/layout/hierarchy2` | T | 2–20 | left to right | hierarchy | named | a tree growing to the side |
| Hierarchy List | `2005/8/layout/hierarchy3` | T | 2–20 | top-down | hierarchy | named | top items as headings, their items listed under them |
| Basic Radial | `2005/8/layout/radial1` | C | 1 + 2–8 | circular | cycle | named | one center item, its items around it |
| Radial Venn | `2005/8/layout/radial3` | C | 1 + 2–6 | circular | venn | auto | a center circle overlapped by its items |
| Basic Matrix | `2005/8/layout/matrix3` | N | 4 | grid | matrix | auto | exactly four quadrants |
| Titled Matrix | `2005/8/layout/matrix1` | C | 1 + 4 | grid | matrix | named | a center title over four quadrants |
| Basic Venn | `2005/8/layout/venn1` | N | 2–3 | circular | venn | auto | two or three overlapping circles |
| Opposing Ideas | `2009/3/layout/OpposingIdeas` | N | 2 | horizontal | columns | named | two opposing sides, points under each |

## Kelk's styles

The SmartArt style presets of Settings → Slides → *SmartArt style* (3.14.0): each one of PowerPoint's SmartArt Styles
and one color set, their definitions copied unchanged from `smartart-styles.pptx` (Basic Block List with the five Best
Match styles and color sets of Primary Theme, Colorful and Accent 1) into `lib/pptx/smart-art-parts.js`. The colors follow
the theme: Kelk makes accents 1 and 2 the deck's colors; Colorful also uses accent 3, which stays Office's.

| Preset | Name | SmartArt Style | Colors |
|---|---|---|---|
| simple | Simple | `quickstyle/simple1` Simple Fill | `colors/accent1_2` Colored Fill - Accent 1 |
| outline | Outline | `quickstyle/simple1` Simple Fill | `colors/accent1_1` Colored Outline - Accent 1 |
| subtle | Subtle | `quickstyle/simple3` Subtle Effect | `colors/accent1_2` Colored Fill - Accent 1 |
| gradient | Gradient | `quickstyle/simple4` Moderate Effect | `colors/accent1_5` Transparent Gradient Range - Accent 1 |
| colorful | Colorful | `quickstyle/simple1` Simple Fill | `colors/colorful1` Colorful - Accent Colors |

## Categories

In the gallery's order.

| Category | What it shows | Typical use | Layouts | Shared with | Kelk | Deck |
|---|---|---|---|---|---|---|
| [List](#list) | Items that are not in a sequence, side by side or stacked, often with a heading and sub-items. | Key points, features, categories, a heading with its details. | 42 | Process, Hierarchy, Pyramid | 4 auto, 7 named | [`smartart-list.pptx`](smartart-list.pptx) |
| [Process](#process) | Steps that follow each other, with arrows or chevrons showing the direction. | Workflows, procedures, stages of a project, a plan. | 51 | List, Timeline, Cycle | 2 auto, 1 named | [`smartart-process.pptx`](smartart-process.pptx) |
| [Cycle](#cycle) | Stages that come back to the start, or parts around a central idea. | Recurring processes (PDCA, a life cycle), parts of a whole around a hub. | 17 | Process, Matrix | 2 auto, 1 named | [`smartart-cycle.pptx`](smartart-cycle.pptx) |
| [Hierarchy](#hierarchy) | A tree: one item above others, levels below. | Organization charts, reporting lines, decision trees, a breakdown of a topic. | 15 | List | 2 auto, 2 named | [`smartart-hierarchy.pptx`](smartart-hierarchy.pptx) |
| [Relationship](#relationship) | How ideas connect, overlap, balance or oppose each other. | Venn diagrams, opposing forces, converging or diverging ideas. | 40 | List, Process, Cycle, Hierarchy, Pyramid, Matrix | 2 auto, 4 named | [`smartart-relationship.pptx`](smartart-relationship.pptx) |
| [Matrix](#matrix) | Parts of a whole in quadrants. | 2×2 comparisons, four aspects of one topic. | 4 | Cycle | 1 auto, 1 named | [`smartart-matrix.pptx`](smartart-matrix.pptx) |
| [Pyramid](#pyramid) | Levels that grow or shrink from top to bottom. | Priorities, foundations and what builds on them, proportions. | 4 | List | 2 auto, 1 named | [`smartart-pyramid.pptx`](smartart-pyramid.pptx) |
| [Picture](#picture) | Layouts built around pictures, with short text. | Photos or icons with captions, teams, products. | 37 | List, Process, Hierarchy | 2 auto, 1 named | [`smartart-picture.pptx`](smartart-picture.pptx) |
| [Timeline](#timeline) | Events in time order on a line. | Milestones, history, a roadmap, dated plans. | 9 | Process | 5 auto | [`smartart-timeline.pptx`](smartart-timeline.pptx) |
| [Meet The Team](#meet-the-team) | Photos with a name and a role. | Introducing people. | 4 | — | — | [`smartart-meet-the-team.pptx`](smartart-meet-the-team.pptx) |
| [Text Card](#text-card) | Text in cards with a number, an icon, a picture or a quote. | Numbered key points, quotes, short descriptions. | 11 | — | 1 named | [`smartart-text-card.pptx`](smartart-text-card.pptx) |

The gallery lists 234 layouts in these eleven categories; 176 of them are different.

## List

[`smartart-list.pptx`](smartart-list.pptx), 42 layouts.

| # | Layout | Description | Id | Definition | Also in | Kelk |
|---|---|---|---|---|---|---|
| 1 | Basic Block List | Use to show non-sequential or grouped blocks of information. Maximizes both horizontal and vertical display space for shapes. | `2005/8/layout/default` | 4 KB | — | yes: `cards blocks` |
| 2 | Alternating Hexagons | Use to represent a series of interconnected ideas. Level 1 text appears inside the hexagons. Level 2 text appears outside the shapes. | `2008/layout/AlternatingHexagons` | 14 KB | — | — |
| 3 | Picture Caption List | Use to show non-sequential or grouped blocks of information. The top shapes are designed to contain pictures and pictures are emphasized over text. Works well for pictures with short text captions. | `2005/8/layout/pList1` | 5 KB | Picture 3 | — |
| 4 | Lined List | Use to show large amounts of text divided into categories and subcategories. Works well with multiple levels of text. Text at the same level is separated by lines. | `2008/layout/LinedList` | 15 KB | Hierarchy 15 | — |
| 5 | Vertical Bullet List | Use to show non-sequential or grouped blocks of information. Works well for lists with long headings or top level information. | `2005/8/layout/vList2` | 5 KB | — | named |
| 6 | Vertical Box List | Use to show several groups of information, especially groups with large amounts of Level 2 text. A good choice for bulleted lists of information. | `2005/8/layout/list1` | 7 KB | — | — |
| 7 | Vertical Bracket List | Use to show grouped blocks of information. Works well with large amounts of Level 2 text. | `urn:diagrams.loki3.com/BracketList` | 6 KB | — | — |
| 8 | Varying Width List | Use for emphasizing items of different weights. Good for large amounts of Level 1 text. The width of each shape is independently determined based on its text. | `urn:diagrams.loki3.com/VaryingWidthList` | 3 KB | — | — |
| 9 | Tab List | Use to show non-sequential or grouped blocks of information. Works well for lists with a small amount of Level 1 text. The first Level 2 displays next to the Level 1 text and the remaining Level 2 text appears beneath the Level 1 text. | `2011/layout/TabList` | 11 KB | — | — |
| 10 | Horizontal Bullet List | Use to show non-sequential or grouped lists of information. Works well with large amounts of text. All text has the same level of emphasis, and direction is not implied. | `2005/8/layout/hList1` | 7 KB | — | named |
| 11 | Square Accent List | Use to show lists of information divided into categories. Level 2 text appears beside a small square shape. Works well with large amounts of Level 2 text. | `2008/layout/SquareAccentList` | 13 KB | — | — |
| 12 | Picture Accent List | Use to show grouped or related information. The small shapes on the upper corners are designed to contain pictures. Emphasizes Level 2 text over Level 1 text, and is a good choice for large amounts of Level 2 text. | `2005/8/layout/hList2` | 10 KB | Relationship 22, Picture 36 | — |
| 13 | Bending Picture Accent List | Use to show non-sequential or grouped blocks of information. The small circular shapes are designed to contain pictures. Works well for illustrating both Level 1 and Level 2 text. Maximizes both horizontal and vertical display space for shapes. | `2005/8/layout/bList2` | 9 KB | Picture 35 | — |
| 14 | Stacked List | Use to show groups of information or steps in a task, process, or workflow. Circular shapes contain Level 1 text, and the corresponding rectangles contain Level 2 text. Works well for numerous details and minimal Level 1 text. | `2005/8/layout/hList9` | 12 KB | — | — |
| 15 | Vertical Action List | Use to show non-sequential or grouped lists of information. Works well with large amounts of text. All text has the same level of emphasis, and direction is not implied. | `2024/layout/VerticalActionList` | 9 KB | — | — |
| 16 | Increasing Circle Process | Use to show a series of steps, with the interior of the circle increasing with each step. Limited to seven Level 1 steps but unlimited Level 2 items. Works well with large amounts of Level 2 text. | `2008/layout/IncreasingCircleProcess` | 18 KB | Process 8 | — |
| 17 | Pie Process | Use to show steps in a process with each pie slice increasing in size up to seven shapes. Level 1 text displays vertically. | `2009/3/layout/PieProcess` | 28 KB | Process 9 | — |
| 18 | Detailed Process | Use with large amounts of Level 2 text to show a progression through stages. | `2005/8/layout/hProcess7` | 12 KB | Process 38 | — |
| 19 | Grouped List | Use to show groups and sub-groups of information, or steps and sub-steps in a task, process, or workflow. Level 1 text corresponds to the top level horizontal shapes, and Level 2 text corresponds to vertical sub-steps under each related top level shape. Works well for emphasizing sub-groups or sub-steps, hierarchical information, or multiple lists of information. | `2005/8/layout/lProcess2` | 7 KB | Relationship 19 | named |
| 20 | Horizontal Picture List | Use to show non-sequential or grouped information with an emphasis on related pictures. The top shapes are designed to contain pictures. | `2005/8/layout/pList2` | 6 KB | Picture 31 | named |
| 21 | Continuous Picture List | Use to show groups of interconnected information. The circular shapes are designed to contain pictures. | `2005/8/layout/hList7` | 6 KB | Process 37, Relationship 20, Picture 32 | — |
| 22 | Picture Strips | Use to show a series of pictures from top to bottom with Level 1 text beside each. | `2008/layout/PictureStrips` | 6 KB | Picture 17 | — |
| 23 | Vertical Picture List | Use to show non-sequential or grouped blocks of information. The small shapes on the left are designed to contain pictures. | `2005/8/layout/vList4` | 7 KB | Picture 33 | named |
| 24 | Alternating Picture Blocks | Use to show a series of pictures from top to bottom. Text appears alternately on the right or left of the picture. | `2008/layout/AlternatingPictureBlocks` | 6 KB | Picture 22 | — |
| 25 | Vertical Picture Accent List | Use to show non-sequential or grouped blocks of information. The small circles are designed to contain pictures. | `2005/8/layout/vList3` | 6 KB | Picture 34 | — |
| 26 | Titled Picture Accent List | Use to show lists of information with an accent picture for each Level 2 text. Level 1 text displays in a separate box at the top of the list. | `2008/layout/PictureAccentList` | 8 KB | Picture 21 | — |
| 27 | Vertical Block List | Use to show groups of information or steps in a task, process, or workflow. Works well with large amounts of Level 2 text. A good choice for text with a main point and multiple sub-points. | `2005/8/layout/vList5` | 7 KB | — | named |
| 28 | Vertical Chevron List | Use to show a progression or sequential steps in a task, process, or workflow, or to emphasize movement or direction. Emphasizes Level 2 text over Level 1 text, and is a good choice for large amounts of Level 2 text. | `2005/8/layout/chevron2` | 9 KB | Process 25 | named |
| 29 | Vertical Accent List | Use to show lists of information. Level 2 text appears in rectangular shapes over vertical chevrons. Emphasizes Level 2 text over Level 1 text, and is a good choice for medium amounts of Level 2 text. | `2008/layout/VerticalAccentList` | 21 KB | — | — |
| 30 | Vertical Arrow List | Use to show a progression or sequential steps in a task, process, or workflow that move toward a common goal. Works well for bulleted lists of information. | `2005/8/layout/vList6` | 6 KB | Process 39 | — |
| 31 | Trapezoid List | Use to show grouped or related information of equal value. Works well with large amounts of text. | `2005/8/layout/hList6` | 5 KB | — | — |
| 32 | Descending Block List | Use to show groups of related ideas or lists of information. The text shapes decrease in height sequentially, and the Level 1 text displays vertically. | `2009/3/layout/BlockDescendingList` | 127 KB | — | — |
| 33 | Icon Circle Label List | Use to show non-sequential or grouped chunks of information accompanied by a related visuals. Works best with icons or small pictures with short text captions. | `2024/layout/IconCircleLabelList` | 8 KB | Picture 12 | named |
| 34 | Table List | Use to show grouped or related information of equal value. The first Level 1 line of text corresponds to the top shape and its Level 2 text is used for the subsequent lists. | `2005/8/layout/hList3` | 6 KB | — | — |
| 35 | Segmented Process | Use to show a progression or sequential steps in a task, process, or workflow. Emphasizes Level 2 text, since each line appears in a separate shape. | `2005/8/layout/process4` | 12 KB | Process 32 | — |
| 36 | Vertical Curved List | Use to show a curved list of information. To add pictures to the accent circle shapes, apply a picture fill. | `2008/layout/VerticalCurvedList` | 77 KB | — | — |
| 37 | Pyramid List | Use to show proportional, interconnected, or hierarchical relationships. Text appears in the rectangular shapes on top of the pyramid background. | `2005/8/layout/pyramid2` | 4 KB | Pyramid 3 | yes: `pyramid list` |
| 38 | Target List | Use to show interrelated or overlapping information. Each of the first seven lines of Level 1 text appears in the rectangular shape. Unused text does not appear, but remains available if you switch layouts. Works well with both Level 1 and Level 2 text. | `2005/8/layout/target3` | 167 KB | Relationship 17 | — |
| 39 | Hierarchy List | Use to show hierarchical relationships progressing across groups. Can also be used to group or list information. | `2005/8/layout/hierarchy3` | 10 KB | Hierarchy 14, Relationship 21 | named |
| 40 | Vertical Circle List | Use to show sequential or grouped data. Works best for Level 1 text, which displays next to a large circular shape. Lower levels of text are separated with smaller circular shapes. | `2008/layout/VerticalCircleList` | 21 KB | — | — |
| 41 | Table Hierarchy | Use to show groups of information built from top to bottom, and the hierarchies within each group. This layout does not contain connecting lines. | `2005/8/layout/hierarchy4` | 17 KB | Hierarchy 8, Relationship 15 | — |
| 42 | Architecture Layout | Use to show hierarchical relationships that build from the bottom up. This layout works well for showing architectural components or objects that build on other objects. | `2005/8/layout/architecture` | 17 KB | Hierarchy 10, Relationship 16 | — |

## Process

[`smartart-process.pptx`](smartart-process.pptx), 51 layouts.

| # | Layout | Description | Id | Definition | Also in | Kelk |
|---|---|---|---|---|---|---|
| 1 | Basic Process | Use to show a progression or sequential steps in a task, process, or workflow. | `2005/8/layout/process1` | 4 KB | — | — |
| 2 | Step Up Process | Use to show an ascending series of steps or lists of information. | `2009/3/layout/StepUpProcess` | 8 KB | — | — |
| 3 | Step Down Process | Use to show a descending process with multiple steps and sub-steps. Works best with small amounts of text. | `2005/8/layout/StepDownProcess` | 11 KB | — | — |
| 4 | Numbered Linear Arrow Process | Use to show a series of numbered steps or tasks that move toward a common goal. Works well for both sequential and parallel processes with numbered items. | `2024/layout/NumberedLinearArrowProcess` | 24 KB | — | — |
| 5 | Accent Process | Use to show a progression, a timeline, or sequential steps in a task, process, or workflow. Works well for illustrating both Level 1 and Level 2 text. | `2005/8/layout/process3` | 10 KB | — | — |
| 6 | Picture Accent Process | Use to show sequential steps in a task, process, or workflow. The rectangular shapes in the background are designed to contain pictures. | `2005/8/layout/hProcess10` | 8 KB | Picture 37 | — |
| 7 | Alternating Flow | Use to show groups of information or sequential steps in a task, process, or workflow. Emphasizes the interaction or relationships among the groups of information. | `2005/8/layout/hProcess4` | 20 KB | — | — |
| 8 | Increasing Circle Process | Use to show a series of steps, with the interior of the circle increasing with each step. Limited to seven Level 1 steps but unlimited Level 2 items. Works well with large amounts of Level 2 text. | `2008/layout/IncreasingCircleProcess` | 18 KB | List 16 | — |
| 9 | Pie Process | Use to show steps in a process with each pie slice increasing in size up to seven shapes. Level 1 text displays vertically. | `2009/3/layout/PieProcess` | 28 KB | List 17 | — |
| 10 | Continuous Block Process | Use to show a progression or sequential steps in a task, process, or workflow. Works best with minimal Level 1 and Level 2 text. | `2005/8/layout/hProcess9` | 5 KB | — | — |
| 11 | Increasing Arrows Process | Use to show sequential and overlapping steps in a process. Limited to five Level 1 items. Level 2 can contain large amounts of text. | `2009/3/layout/IncreasingArrowsProcess` | 70 KB | — | — |
| 12 | Interconnected Block Process | Use to show sequential steps in a process. Works best with small amounts of Level 1 text and medium amounts of Level 2 text. | `2011/layout/InterconnectedBlockProcess` | 118 KB | — | — |
| 13 | Continuous Arrow Process | Use to show a timeline or sequential steps in a task, process, or workflow. Works best with Level 1 text because each line of Level 1 text appears inside the arrow shape. Level 2 text appears outside the arrow shape. | `2005/8/layout/hProcess3` | 11 KB | — | — |
| 14 | Converging Text | Use to show multiple steps or parts that merge into a whole. Limited to one Level 1 shape that contains text and a maximum of five Level 2 shapes. | `2011/layout/ConvergingText` | 153 KB | — | — |
| 15 | Process Arrows | Use to show information illustrating a process or workflow. Level 1 text appears in the circular shapes and Level 2 text appears in the arrow shapes. Works best for minimal text and to emphasize movement or direction. | `2005/8/layout/hProcess6` | 10 KB | — | — |
| 16 | Bullet Timeline | Displays events in chronological order. Each event should have a date or name up to medium length and the option to add a description that can be medium or a bit longer in length. | `2024/layout/BulletTimeline` | 40 KB | Timeline 1 | — |
| 17 | Bullet Timeline Inverted | Displays events in chronological order with an inverted layout. Each event should have a date or name up to medium length and the option to add a description that can be medium or a bit longer in length. | `2024/layout/BulletTimelineInverted` | 40 KB | Timeline 2 | — |
| 18 | Circle Accent Timeline | Use to show a series of events or timeline information. Level 1 text appears next to larger circular shapes. Level 2 text appears next to smaller circular shapes. | `2008/layout/CircleAccentTimeline` | 17 KB | Timeline 5 | — |
| 19 | Basic Timeline | Use to show sequential steps in a task, process, or workflow, or to show timeline information. Works well with both Level 1 and Level 2 text. | `2005/8/layout/hProcess11` | 9 KB | Timeline 4 | yes: `timeline` (9–12 items) |
| 20 | Circle Process | Use to show sequential steps in a process. Limited to eleven Level 1 shapes with an unlimited number of Level 2 shapes. Works best with small amounts of text. Unused text does not appear, but remains available if you switch layouts. | `2011/layout/CircleProcess` | 343 KB | — | — |
| 21 | Basic Chevron Process | Use to show a progression; a timeline; sequential steps in a task, process, or workflow; or to emphasize movement or direction. Level 1 text appears inside an arrow shape while Level 2 text appears below the arrow shapes. | `2005/8/layout/chevron1` | 9 KB | — | yes: `process` |
| 22 | Chevron Accent Process | Use to show sequential steps in a task, process, or workflow, or to emphasize movement or direction. Works best with minimal Level 1 and Level 2 text. | `2005/8/layout/chevronAccent+Icon` | 5 KB | — | — |
| 23 | Closed Chevron Process | Use to show a progression, a timeline, or sequential steps in a task, process, or workflow, or to emphasize movement or direction. Can be used to emphasize information in the starting shape. Works best with Level 1 text only. | `2005/8/layout/hChevron3` | 9 KB | — | — |
| 24 | Chevron List | Use to show a progression through several processes that make up an overall workflow. Also works for illustrating contrasting processes. The Level 1 text corresponds to the first arrow shape on the left, while the Level 2 text corresponds to horizontal sub-steps for each shape that contains Level 1 text. | `2005/8/layout/lProcess3` | 9 KB | — | — |
| 25 | Vertical Chevron List | Use to show a progression or sequential steps in a task, process, or workflow, or to emphasize movement or direction. Emphasizes Level 2 text over Level 1 text, and is a good choice for large amounts of Level 2 text. | `2005/8/layout/chevron2` | 9 KB | List 28 | named |
| 26 | Sub Step Process | Use to show a multi-step process with sub-steps between each instance of Level 1 text. Works best with small amounts of text and is limited to seven Level 1 steps. Each Level 1 step can have unlimited sub-steps. | `2009/3/layout/SubStepProcess` | 56 KB | — | — |
| 27 | Phased Process | Use to show three phases of a process. Limited to three Level 1 items. The first two Level 1 items can each contain four Level 2 items, and the third Level 1 item can contain an unlimited number of Level 2 items. Works best with small amounts of text. | `2009/3/layout/PhasedProcess` | 63 KB | — | — |
| 28 | Random to Result Process | Use to show, through a series of steps, how several chaotic ideas can result in a unified goal or idea. Supports multiple items of Level 1 text, but the first and last Level 1 corresponding shapes are fixed. Works best with small amounts of Level 1 text and medium amounts of Level 2 text. | `2009/3/layout/RandomtoResultProcess` | 25 KB | — | — |
| 29 | Vertical Process | Use to show a progression or sequential steps in a task, process, or workflow from top to bottom. Works best with Level 1 text, since the vertical space is limited. | `2005/8/layout/process2` | 5 KB | — | — |
| 30 | Staged Process | Use to show a downward progression through stages. Each of the first five lines of Level 1 text corresponds with a rectangle. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/vProcess5` | 58 KB | — | — |
| 31 | Process List | Use to show multiple groups of information or steps and sub-steps in a task, process, or workflow. Level 1 text corresponds to the top horizontal shapes, and Level 2 text corresponds to vertical sub-steps under each related top level shape. | `2005/8/layout/lProcess1` | 8 KB | — | — |
| 32 | Segmented Process | Use to show a progression or sequential steps in a task, process, or workflow. Emphasizes Level 2 text, since each line appears in a separate shape. | `2005/8/layout/process4` | 12 KB | List 35 | — |
| 33 | Circle Arrow Process | Use to show sequential items with supporting text for each item. This diagram works best with small amounts of Level 1 text. | `2009/layout/CircleArrowProcess` | 125 KB | Cycle 17 | — |
| 34 | Basic Bending Process | Use to show a progression or sequential steps in a task, process, or workflow. Maximizes both horizontal and vertical display space for shapes. | `2005/8/layout/process5` | 5 KB | — | — |
| 35 | Repeating Bending Process | Use to show a progression or sequential steps in a task, process, or workflow. Maximizes both horizontal and vertical display space for shapes. | `2005/8/layout/bProcess3` | 6 KB | — | — |
| 36 | Vertical Bending Process | Use to show a progression or sequential steps in a task, process, or workflow. Maximizes both horizontal and vertical display space for shapes. Places more emphasis on the interrelationships among the shapes than on direction or movement. | `2005/8/layout/bProcess4` | 7 KB | — | — |
| 37 | Continuous Picture List | Use to show groups of interconnected information. The circular shapes are designed to contain pictures. | `2005/8/layout/hList7` | 6 KB | List 21, Relationship 20, Picture 32 | — |
| 38 | Detailed Process | Use with large amounts of Level 2 text to show a progression through stages. | `2005/8/layout/hProcess7` | 12 KB | List 18 | — |
| 39 | Vertical Arrow List | Use to show a progression or sequential steps in a task, process, or workflow that move toward a common goal. Works well for bulleted lists of information. | `2005/8/layout/vList6` | 6 KB | List 30 | — |
| 40 | Ascending Picture Accent Process | Use to show an ascending series of pictures with descriptive text. Works best with a small amount of text. | `2008/layout/AscendingPictureAccentProcess` | 237 KB | Picture 23 | — |
| 41 | Upward Arrow | Use to show a progression or steps that trend upward in a task, process, or workflow. Each of the first five lines of Level 1 text corresponds to a point on the arrow. Works best with minimal text. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/arrow2` | 63 KB | — | — |
| 42 | Descending Process | Use to show a descending series of events. The first Level 1 text is at the top of arrow, and the last Level 1 text displays at the bottom of the arrow. Only the first seven Level 1 items appear. Works best with small to medium amounts of text. | `2009/3/layout/DescendingProcess` | 29 KB | — | — |
| 43 | Circular Bending Process | Use to show a long or non-linear sequence or steps in a task, process, or workflow. Works best with Level 1 text only. Maximizes both horizontal and vertical display space for shapes. | `2005/8/layout/bProcess2` | 10 KB | — | — |
| 44 | Equation | Use to show sequential steps or tasks that depict a plan or result. The last Level 1 line of text appears after the equals sign (=).Works best with Level 1 text only. | `2005/8/layout/equation1` | 5 KB | Relationship 23 | — |
| 45 | Vertical Equation | Use to show sequential steps or tasks that depict a plan or result. The last Level 1 line of text appears after the arrow. Works best with Level 1 text only. | `2005/8/layout/equation2` | 9 KB | Relationship 24 | — |
| 46 | Funnel | Use to show the filtering of information or how parts merge into a whole. Emphasizes the final outcome. Can contain up to four lines of Level 1 text; the last of these four Level 1 text lines appears below the funnel and the other lines correspond to a circular shape. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/funnel1` | 12 KB | Relationship 3 | — |
| 47 | Gear | Use to show interlocking ideas. Each of the first three lines of Level 1 text corresponds to a gear shape, and their corresponding Level 2 text appears in rectangles next to the gear shape. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/gear1` | 19 KB | Cycle 15, Relationship 4 | — |
| 48 | Arrow Ribbon | Use to show either related or contrasting concepts with some connection, such as opposing forces. The first two lines of Level 1 text are used for text in the arrows. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/arrow6` | 5 KB | Relationship 9 | — |
| 49 | Opposing Arrows | Use to show two opposing ideas, or ideas that diverge from a central point. Each of the first two lines of Level 1 text corresponds to an arrow. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/arrow4` | 10 KB | Relationship 13 | — |
| 50 | Converging Arrows | Use to show ideas or concepts that converge to a central point. Works best with Level 1 text only. | `2005/8/layout/arrow5` | 6 KB | Relationship 11 | — |
| 51 | Diverging Arrows | Use to show ideas or concepts that progress outward from a central source. Works best with Level 1 text only. | `2005/8/layout/arrow1` | 6 KB | Relationship 12 | — |

## Cycle

[`smartart-cycle.pptx`](smartart-cycle.pptx), 17 layouts.

| # | Layout | Description | Id | Definition | Also in | Kelk |
|---|---|---|---|---|---|---|
| 1 | Basic Cycle | Use to represent a continuing sequence of stages, tasks, or events in a circular flow. Emphasizes the stages or steps rather than the connecting arrows or flow. Works best with Level 1 text only. | `2005/8/layout/cycle2` | 6 KB | — | yes: `cycle` |
| 2 | Text Cycle | Use to represent a continuing sequence of stages, tasks, or events in a circular flow. Emphasizes the arrows or flow rather than the stages or steps. Works best with Level 1 text only. | `2005/8/layout/cycle1` | 6 KB | — | — |
| 3 | Block Cycle | Use to represent a continuing sequence of stages, tasks, or events in a circular flow. Emphasizes the stages or steps rather than the connecting arrows or flow. | `2005/8/layout/cycle5` | 6 KB | — | — |
| 4 | Nondirectional Cycle | Use to represent a continuing sequence of stages, tasks, or events in a circular flow. Each shape has the same level of importance. Works well when direction does not need to be indicated. | `2005/8/layout/cycle6` | 6 KB | Relationship 32 | — |
| 5 | Continuous Cycle | Use to represent a continuing sequence of stages, tasks, or events in a circular flow. Emphasizes the connection between all components. Works best with Level 1 text only. | `2005/8/layout/cycle3` | 14 KB | — | — |
| 6 | Multidirectional Cycle | Use to represent a continuing sequence of stages, tasks, or events that can occur in any direction. | `2005/8/layout/cycle7` | 6 KB | — | — |
| 7 | Segmented Cycle | Use to show a progression or a sequence of stages, tasks, or events in a circular flow. Emphasizes the interconnected pieces. Each of the first seven lines of Level 1 text corresponds to a wedge or pie shape. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/cycle8` | 75 KB | — | — |
| 8 | Basic Pie | Use to show how individual parts form a whole. The first seven lines of Level 1 text correspond to the evenly distributed wedge or pie shapes. The top Level 1 text shape appears outside of the rest of the pie for emphasis. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/chart3` | 60 KB | Relationship 35 | — |
| 9 | Hexagon Radial | Use to show a sequential process that relates to a central idea or theme. Limited to six Level 2 shapes. Works best with small amounts of text. Unused text does not appear, but remains available if you switch layouts. | `2011/layout/HexagonRadial` | 54 KB | — | — |
| 10 | Radial Cycle | Use to show the relationship to a central idea. Emphasizes both information in the center circle and how information in the outer ring of circles contributes to the central idea. The first Level 1 line of text corresponds to the central circle, and its Level 2 text corresponds to the outer ring of circles. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/radial6` | 15 KB | Relationship 29 | — |
| 11 | Basic Radial | Use to show the relationship to a central idea in a cycle. The first line of Level 1 text corresponds to the central shape, and its Level 2 text corresponds to the surrounding circular shapes. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/radial1` | 7 KB | Relationship 30 | named |
| 12 | Diverging Radial | Use to show relationships to a central idea in a cycle. The first Level 1 line of text corresponds to the central circular shape. Emphasizes the surrounding circles rather than the central idea. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/radial5` | 8 KB | Relationship 31 | — |
| 13 | Radial Venn | Use to show both overlapping relationships and the relationship to a central idea in a cycle. The first line of Level 1 text corresponds to the central shape and the lines of Level 2 text correspond to the surrounding circular shapes. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/radial3` | 6 KB | Relationship 39 | named |
| 14 | Cycle Matrix | Use to show the relationship to a central idea in a cyclical progression. Each of the first four lines of Level 1 text corresponds to a wedge or pie shape, and Level 2 text appears in a rectangular shape to the side of the wedge or pie shape. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/cycle4` | 28 KB | Matrix 4, Relationship 34 | — |
| 15 | Gear | Use to show interlocking ideas. Each of the first three lines of Level 1 text corresponds to a gear shape, and their corresponding Level 2 text appears in rectangles next to the gear shape. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/gear1` | 19 KB | Process 47, Relationship 4 | — |
| 16 | Radial Cluster | Use to show data that relates to a central idea or theme. The top Level 1 text appears in the center. Level 2 text appears in surrounding shapes. Can contain up to seven Level 2 shapes. Unused text does not appear, but remains available if you switch layouts. Works best with small amounts of text. | `2008/layout/RadialCluster` | 126 KB | Relationship 26 | — |
| 17 | Circle Arrow Process | Use to show sequential items with supporting text for each item. This diagram works best with small amounts of Level 1 text. | `2009/layout/CircleArrowProcess` | 125 KB | Process 33 | — |

## Hierarchy

[`smartart-hierarchy.pptx`](smartart-hierarchy.pptx), 15 layouts.

| # | Layout | Description | Id | Definition | Also in | Kelk |
|---|---|---|---|---|---|---|
| 1 | Organization Chart | Use to show hierarchical information or reporting relationships in an organization. The assistant shape and the Org Chart hanging layouts are available with this layout. | `2005/8/layout/orgChart1` | 38 KB | — | yes: `hierarchy` |
| 2 | Picture Organization Chart | Use to show hierarchical information or reporting relationships in an organization, with corresponding pictures. The assistant shape and the Org Chart hanging layouts are available with this layout. | `2005/8/layout/pictureOrgChart+Icon` | 44 KB | — | — |
| 3 | Name and Title Organization Chart | Use to show hierarchical information or reporting relationships in an organization. To enter text in the title box, type directly in the smaller rectangular shape. The assistant shape and Org Chart hanging layouts are available with this layout. | `2008/layout/NameandTitleOrganizationalChart` | 43 KB | — | yes: `hierarchy titles` |
| 4 | Half Circle Organization Chart | Use to show hierarchical information or reporting relationships in an organization. The assistant shapes and Org Chart hanging layouts are available with this layout. | `2008/layout/HalfCircleOrganizationChart` | 47 KB | — | — |
| 5 | Circle Picture Hierarchy | Use to show hierarchical information or reporting relationships in an organization. Pictures appear in circles and corresponding text appears next to the pictures. | `2009/layout/CirclePictureHierarchy` | 19 KB | Picture 30 | — |
| 6 | Hierarchy | Use to show hierarchical relationships progressing from top to bottom. | `2005/8/layout/hierarchy1` | 19 KB | — | — |
| 7 | Labeled Hierarchy | Use to show hierarchical relationships progressing from top to bottom and grouped hierarchically. Emphasizes heading or level 1 text. The first line of Level 1 text appears in the shape at the beginning of the hierarchy, and all subsequent lines of Level 1 text appear to the left of the long rectangles. | `2005/8/layout/hierarchy6` | 18 KB | — | — |
| 8 | Table Hierarchy | Use to show groups of information built from top to bottom, and the hierarchies within each group. This layout does not contain connecting lines. | `2005/8/layout/hierarchy4` | 17 KB | List 41, Relationship 15 | — |
| 9 | Horizontal Organization Chart | Use to show hierarchical information horizontally or reporting relationships in an organization. The assistant shape and the Org Chart hanging layouts are available with this layout. | `2009/3/layout/HorizontalOrganizationChart` | 38 KB | — | — |
| 10 | Architecture Layout | Use to show hierarchical relationships that build from the bottom up. This layout works well for showing architectural components or objects that build on other objects. | `2005/8/layout/architecture` | 17 KB | List 42, Relationship 16 | — |
| 11 | Horizontal Multi-Level Hierarchy | Use to show large amounts of hierarchical information progressing horizontally. The top of the hierarchy is displayed vertically. This layout supports many levels in the hierarchy. | `2008/layout/HorizontalMultiLevelHierarchy` | 10 KB | — | — |
| 12 | Horizontal Hierarchy | Use to show hierarchical relationships progressing horizontally. Works well for decision trees. | `2005/8/layout/hierarchy2` | 10 KB | — | named |
| 13 | Horizontal Labeled Hierarchy | Use to show hierarchical relationships progressing horizontally and grouped hierarchically. Emphasizes heading or level 1 text. The first line of Level 1 text appears in the shape at the beginning of the hierarchy, and the second and all subsequent lines of Level 1 text appear at the top of the tall rectangles. | `2005/8/layout/hierarchy5` | 20 KB | — | — |
| 14 | Hierarchy List | Use to show hierarchical relationships progressing across groups. Can also be used to group or list information. | `2005/8/layout/hierarchy3` | 10 KB | List 39, Relationship 21 | named |
| 15 | Lined List | Use to show large amounts of text divided into categories and subcategories. Works well with multiple levels of text. Text at the same level is separated by lines. | `2008/layout/LinedList` | 15 KB | List 4 | — |

## Relationship

[`smartart-relationship.pptx`](smartart-relationship.pptx), 40 layouts.

| # | Layout | Description | Id | Definition | Also in | Kelk |
|---|---|---|---|---|---|---|
| 1 | Balance | Use to compare or show the relationship between two ideas. Each of the first two lines of Level 1 text corresponds to text at the top of one side of the center point. Emphasizes Level 2 text, which is limited to four shapes on each side of the center point. The balance tips towards the side with the most shapes containing Level 2 text. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/balance1` | 128 KB | — | — |
| 2 | Circle Relationship | Use to show the relationship to or from a central idea. Level 2 text is added non-sequentially and is limited to five items. There can only be one Level 1 item. | `2009/3/layout/CircleRelationship` | 39 KB | — | — |
| 3 | Funnel | Use to show the filtering of information or how parts merge into a whole. Emphasizes the final outcome. Can contain up to four lines of Level 1 text; the last of these four Level 1 text lines appears below the funnel and the other lines correspond to a circular shape. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/funnel1` | 12 KB | Process 46 | — |
| 4 | Gear | Use to show interlocking ideas. Each of the first three lines of Level 1 text corresponds to a gear shape, and their corresponding Level 2 text appears in rectangles next to the gear shape. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/gear1` | 19 KB | Process 47, Cycle 15 | — |
| 5 | Hexagon Cluster | Use to show pictures with associated descriptive text. Small hexagons indicate the picture and text pair. Works best with small amounts of text. | `2008/layout/HexagonCluster` | 115 KB | Picture 28 | — |
| 6 | Opposing Ideas | Use to show two opposing or contrasting ideas. Can have one or two Level 1 items. Each Level 1 text can contain multiple sub-levels. Works well with large amounts of text. | `2009/3/layout/OpposingIdeas` | 20 KB | — | named |
| 7 | Plus and Minus | Use to show the pros and cons of two ideas. Each Level 1 text can contain multiple sub-levels. Works well with large amounts of text. Limited to two Level 1 items. | `2009/3/layout/PlusandMinus` | 8 KB | — | — |
| 8 | Reverse List | Use to change between two items. Only the first two items of text display, and each item can contain a large amount of text. Works well to show a change between two items or shift in order. | `2009/layout/ReverseList` | 10 KB | — | — |
| 9 | Arrow Ribbon | Use to show either related or contrasting concepts with some connection, such as opposing forces. The first two lines of Level 1 text are used for text in the arrows. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/arrow6` | 5 KB | Process 48 | — |
| 10 | Counterbalance Arrows | Use to show two opposing ideas or concepts. Each of the first two lines of Level 1 text corresponds to an arrow and works well with Level 2 text. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/arrow3` | 10 KB | — | — |
| 11 | Converging Arrows | Use to show ideas or concepts that converge to a central point. Works best with Level 1 text only. | `2005/8/layout/arrow5` | 6 KB | Process 50 | — |
| 12 | Diverging Arrows | Use to show ideas or concepts that progress outward from a central source. Works best with Level 1 text only. | `2005/8/layout/arrow1` | 6 KB | Process 51 | — |
| 13 | Opposing Arrows | Use to show two opposing ideas, or ideas that diverge from a central point. Each of the first two lines of Level 1 text corresponds to an arrow. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/arrow4` | 10 KB | Process 49 | — |
| 14 | Segmented Pyramid | Use to show containment, proportional, or interconnected relationships. The first nine lines of Level 1 text appear in the triangular shapes. Unused text does not appear, but remains available if you switch layouts. Works best with Level 1 text only. | `2005/8/layout/pyramid4` | 14 KB | Pyramid 4 | — |
| 15 | Table Hierarchy | Use to show groups of information built from top to bottom, and the hierarchies within each group. This layout does not contain connecting lines. | `2005/8/layout/hierarchy4` | 17 KB | List 41, Hierarchy 8 | — |
| 16 | Architecture Layout | Use to show hierarchical relationships that build from the bottom up. This layout works well for showing architectural components or objects that build on other objects. | `2005/8/layout/architecture` | 17 KB | List 42, Hierarchy 10 | — |
| 17 | Target List | Use to show interrelated or overlapping information. Each of the first seven lines of Level 1 text appears in the rectangular shape. Unused text does not appear, but remains available if you switch layouts. Works well with both Level 1 and Level 2 text. | `2005/8/layout/target3` | 167 KB | List 38 | — |
| 18 | Nested Target | Use to show containment relationships. Each of the first three lines of Level 1 text correspond to the upper left text in the shapes, and Level 2 text corresponds to the smaller shapes. Works best with minimal Level 2 lines of text. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/target2` | 34 KB | — | — |
| 19 | Grouped List | Use to show groups and sub-groups of information, or steps and sub-steps in a task, process, or workflow. Level 1 text corresponds to the top level horizontal shapes, and Level 2 text corresponds to vertical sub-steps under each related top level shape. Works well for emphasizing sub-groups or sub-steps, hierarchical information, or multiple lists of information. | `2005/8/layout/lProcess2` | 7 KB | List 19 | named |
| 20 | Continuous Picture List | Use to show groups of interconnected information. The circular shapes are designed to contain pictures. | `2005/8/layout/hList7` | 6 KB | List 21, Process 37, Picture 32 | — |
| 21 | Hierarchy List | Use to show hierarchical relationships progressing across groups. Can also be used to group or list information. | `2005/8/layout/hierarchy3` | 10 KB | List 39, Hierarchy 14 | named |
| 22 | Picture Accent List | Use to show grouped or related information. The small shapes on the upper corners are designed to contain pictures. Emphasizes Level 2 text over Level 1 text, and is a good choice for large amounts of Level 2 text. | `2005/8/layout/hList2` | 10 KB | List 12, Picture 36 | — |
| 23 | Equation | Use to show sequential steps or tasks that depict a plan or result. The last Level 1 line of text appears after the equals sign (=).Works best with Level 1 text only. | `2005/8/layout/equation1` | 5 KB | Process 44 | — |
| 24 | Vertical Equation | Use to show sequential steps or tasks that depict a plan or result. The last Level 1 line of text appears after the arrow. Works best with Level 1 text only. | `2005/8/layout/equation2` | 9 KB | Process 45 | — |
| 25 | Converging Radial | Use to show relationships of concepts or components to a central idea in a cycle. The first line of Level 1 text corresponds to the central circular shape and the lines of Level 2 text correspond to the surrounding rectangular shapes. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/radial4` | 8 KB | — | — |
| 26 | Radial Cluster | Use to show data that relates to a central idea or theme. The top Level 1 text appears in the center. Level 2 text appears in surrounding shapes. Can contain up to seven Level 2 shapes. Unused text does not appear, but remains available if you switch layouts. Works best with small amounts of text. | `2008/layout/RadialCluster` | 126 KB | Cycle 16 | — |
| 27 | Radial List | Use to show relationships to a central idea in a cycle. The center shape can contain a picture. Level 1 text appears in the smaller circles and any related Level 2 text appears to the side of the smaller circles. | `2005/8/layout/radial2` | 11 KB | — | — |
| 28 | Tabbed Arc | Use to show a set of related items arcing over a common area. Best with small amounts of text. | `urn:diagrams.loki3.com/TabbedArc+Icon` | 4 KB | — | — |
| 29 | Radial Cycle | Use to show the relationship to a central idea. Emphasizes both information in the center circle and how information in the outer ring of circles contributes to the central idea. The first Level 1 line of text corresponds to the central circle, and its Level 2 text corresponds to the outer ring of circles. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/radial6` | 15 KB | Cycle 10 | — |
| 30 | Basic Radial | Use to show the relationship to a central idea in a cycle. The first line of Level 1 text corresponds to the central shape, and its Level 2 text corresponds to the surrounding circular shapes. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/radial1` | 7 KB | Cycle 11 | named |
| 31 | Diverging Radial | Use to show relationships to a central idea in a cycle. The first Level 1 line of text corresponds to the central circular shape. Emphasizes the surrounding circles rather than the central idea. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/radial5` | 8 KB | Cycle 12 | — |
| 32 | Nondirectional Cycle | Use to represent a continuing sequence of stages, tasks, or events in a circular flow. Each shape has the same level of importance. Works well when direction does not need to be indicated. | `2005/8/layout/cycle6` | 6 KB | Cycle 4 | — |
| 33 | Basic Target | Use to show containment, gradations, or hierarchical relationships. The first five lines of Level 1 text are associated with a circle. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/target1` | 54 KB | — | — |
| 34 | Cycle Matrix | Use to show the relationship to a central idea in a cyclical progression. Each of the first four lines of Level 1 text corresponds to a wedge or pie shape, and Level 2 text appears in a rectangular shape to the side of the wedge or pie shape. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/cycle4` | 28 KB | Cycle 14, Matrix 4 | — |
| 35 | Basic Pie | Use to show how individual parts form a whole. The first seven lines of Level 1 text correspond to the evenly distributed wedge or pie shapes. The top Level 1 text shape appears outside of the rest of the pie for emphasis. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/chart3` | 60 KB | Cycle 8 | — |
| 36 | Basic Venn | Use to show overlapping or interconnected relationships. The first seven lines of Level 1 text correspond with a circle. If there are four or fewer lines of Level 1 text, the text is inside the circles. If there are more than four lines of Level 1 text, the text is outside of the circles. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/venn1` | 36 KB | — | named |
| 37 | Linear Venn | Use to show overlapping relationships in a sequence. Works best with Level 1 text only. | `2005/8/layout/venn3` | 4 KB | — | — |
| 38 | Stacked Venn | Use to show overlapping relationships. A good choice for emphasizing growth or gradation. Works best with Level 1 text only. The first seven lines of Level 1 text correspond to a circular shape. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/venn2` | 29 KB | — | — |
| 39 | Radial Venn | Use to show both overlapping relationships and the relationship to a central idea in a cycle. The first line of Level 1 text corresponds to the central shape and the lines of Level 2 text correspond to the surrounding circular shapes. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/radial3` | 6 KB | Cycle 13 | named |
| 40 | Interconnected Rings | Use to show overlapping or interconnected ideas or concepts. The first seven lines of Level 1 text correspond with a circle. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/rings+Icon` | 25 KB | — | — |

## Matrix

[`smartart-matrix.pptx`](smartart-matrix.pptx), 4 layouts.

| # | Layout | Description | Id | Definition | Also in | Kelk |
|---|---|---|---|---|---|---|
| 1 | Basic Matrix | Use to show the relationship of components to a whole in quadrants. The first four lines of Level 1 text appear in the quadrants. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/matrix3` | 8 KB | — | named |
| 2 | Titled Matrix | Use to show the relationships of four quadrants to a whole. The first line of Level 1 text corresponds to the central shape, and the first four lines of Level 2 text appear in the quadrants. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/matrix1` | 13 KB | — | named |
| 3 | Grid Matrix | Use to show the placement of concepts along two axes. Emphasizes the individual components rather than the whole. The first four lines of Level 1 text appear in the quadrants. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/matrix2` | 8 KB | — | — |
| 4 | Cycle Matrix | Use to show the relationship to a central idea in a cyclical progression. Each of the first four lines of Level 1 text corresponds to a wedge or pie shape, and Level 2 text appears in a rectangular shape to the side of the wedge or pie shape. Unused text does not appear, but remains available if you switch layouts. | `2005/8/layout/cycle4` | 28 KB | Cycle 14, Relationship 34 | — |

## Pyramid

[`smartart-pyramid.pptx`](smartart-pyramid.pptx), 4 layouts.

| # | Layout | Description | Id | Definition | Also in | Kelk |
|---|---|---|---|---|---|---|
| 1 | Basic Pyramid | Use to show proportional, interconnected, or hierarchical relationships with the largest component on the bottom and narrowing up. Level 1 text appears in the pyramid segments and Level 2 text appears in shapes alongside each segment. | `2005/8/layout/pyramid1` | 8 KB | — | yes: `pyramid` |
| 2 | Inverted Pyramid | Use to show proportional, interconnected, or hierarchical relationships with the largest component on the top and narrowing down. Level 1 text appears in the pyramid segments and Level 2 text appears in shapes alongside each segment. | `2005/8/layout/pyramid3` | 8 KB | — | named |
| 3 | Pyramid List | Use to show proportional, interconnected, or hierarchical relationships. Text appears in the rectangular shapes on top of the pyramid background. | `2005/8/layout/pyramid2` | 4 KB | List 37 | yes: `pyramid list` |
| 4 | Segmented Pyramid | Use to show containment, proportional, or interconnected relationships. The first nine lines of Level 1 text appear in the triangular shapes. Unused text does not appear, but remains available if you switch layouts. Works best with Level 1 text only. | `2005/8/layout/pyramid4` | 14 KB | Relationship 14 | — |

## Picture

[`smartart-picture.pptx`](smartart-picture.pptx), 37 layouts.

| # | Layout | Description | Id | Definition | Also in | Kelk |
|---|---|---|---|---|---|---|
| 1 | Accented Picture | Use to show a central, photographic idea with related ideas on the side. The top Level 1 text appears over the central picture. Corresponding text for other Level 1 shapes appear next to the small circular pictures. This layout also works well with no text. | `2008/layout/AccentedPicture` | 19 KB | — | — |
| 2 | Circular Picture Callout | Use to show a central idea and sub-ideas or related items. The text for the first picture covers the lower portion of the picture. The corresponding text for other Level 1 shapes appears next to the small circular pictures. This diagram also works well with no text. | `2008/layout/CircularPictureCallout` | 85 KB | — | — |
| 3 | Picture Caption List | Use to show non-sequential or grouped blocks of information. The top shapes are designed to contain pictures and pictures are emphasized over text. Works well for pictures with short text captions. | `2005/8/layout/pList1` | 5 KB | List 3 | — |
| 4 | Radial Picture List | Use to show relationships to a central idea. The Level 1 shape contains text and all Level 2 shapes contain a picture with corresponding text. Limited to four Level 2 pictures. Unused pictures do not appear, but remain available if you switch layouts. Works best with a small amount of Level 2 text. | `2011/layout/RadialPictureList` | 37 KB | — | — |
| 5 | Snapshot Picture List | Use to show pictures with explanatory text. Level 2 text can display lists of information. Works well with a large amount of text. | `2009/3/layout/SnapshotPictureList` | 9 KB | — | — |
| 6 | Spiral Picture | Use to show a series of up to five pictures with corresponding Level 1 captions that spiral in to the center. | `2009/3/layout/SpiralPicture` | 38 KB | — | — |
| 7 | Captioned Pictures | Use to show pictures with multiple levels of text. Works best with a small amount of Level 1 text and a medium amount of Level 2 text. | `2008/layout/CaptionedPictures` | 10 KB | — | — |
| 8 | Bending Picture Caption | Use to show a sequential series of pictures. The box covering the bottom corner can contain small amounts of text. | `2008/layout/BendingPictureCaption` | 6 KB | — | — |
| 9 | Picture Frame | Use to show pictures and the corresponding Level 1 text, both displayed in an offset frame. Works best with Level 1 text only. | `2011/layout/Picture Frame` | 7 KB | — | — |
| 10 | Bending Picture Semi-Transparent Text | Use to show a series of pictures. A semi-transparent box covers the lower portion of the picture and contains all levels of text. | `2008/layout/BendingPictureSemiTransparentText` | 5 KB | — | — |
| 11 | Bending Picture Blocks | Use to show a series of pictures. The box covering the bottom corner can contain small amounts of text. | `2008/layout/BendingPictureBlocks` | 6 KB | — | — |
| 12 | Icon Circle Label List | Use to show non-sequential or grouped chunks of information accompanied by a related visuals. Works best with icons or small pictures with short text captions. | `2024/layout/IconCircleLabelList` | 8 KB | List 33 | named |
| 13 | Bending Picture Caption List | Use to show a series of pictures. The title and description appear in a callout shape under each picture. | `2008/layout/BendingPictureCaptionList` | 6 KB | — | — |
| 14 | Titled Picture Blocks | Use to show a series of pictures. Level 1 text appears above each picture. Level 2 text appears to the side and slightly overlapping each picture. | `2008/layout/TitledPictureBlocks` | 9 KB | — | — |
| 15 | Picture Grid | Use to show pictures laid out on a square grid. Best with a small amount of Level 1 text, which appears above the picture. | `2008/layout/PictureGrid` | 8 KB | — | — |
| 16 | Picture Accent Blocks | Use to show a group of pictures in blocks starting from the corner. The corresponding text displays vertically. Works well as an accent on title or sub-title slides or for section breaks of a document. | `2008/layout/PictureAccentBlocks` | 8 KB | — | — |
| 17 | Picture Strips | Use to show a series of pictures from top to bottom with Level 1 text beside each. | `2008/layout/PictureStrips` | 6 KB | List 22 | — |
| 18 | Theme Picture Accent | Use to show a group of pictures with the first picture being centered and the largest. Can contain up to six Level 1 pictures. Unused pictures do not appear, but remain available if you switch layouts. Works best with small amounts of text. | `2011/layout/ThemePictureAccent` | 55 KB | — | — |
| 19 | Theme Picture Grid | Use to show a group of pictures with the first picture being the largest. Can contain up to five Level 1 pictures. Unused pictures do not appear, but remain available if you switch layouts. Works best with small amounts of corresponding text. | `2011/layout/ThemePictureGrid` | 35 KB | — | — |
| 20 | Theme Picture Alternating Accent | Use to show a group of pictures with the first picture being the largest and on top. Additional Level 1 pictures alternate between squares and rectangles with a limit of nine Level 1 pictures. Works best with small amounts of text. Unused text does not appear, but remains available if you switch layouts. | `2011/layout/ThemePictureAlternatingAccent` | 47 KB | — | — |
| 21 | Titled Picture Accent List | Use to show lists of information with an accent picture for each Level 2 text. Level 1 text displays in a separate box at the top of the list. | `2008/layout/PictureAccentList` | 8 KB | List 26 | — |
| 22 | Alternating Picture Blocks | Use to show a series of pictures from top to bottom. Text appears alternately on the right or left of the picture. | `2008/layout/AlternatingPictureBlocks` | 6 KB | List 24 | — |
| 23 | Ascending Picture Accent Process | Use to show an ascending series of pictures with descriptive text. Works best with a small amount of text. | `2008/layout/AscendingPictureAccentProcess` | 237 KB | Process 40 | — |
| 24 | Alternating Picture Circles | Use to show a set of pictures with text. The corresponding text appears in the central circles with the images alternating from left to right. | `2008/layout/AlternatingPictureCircles` | 20 KB | — | — |
| 25 | Title Picture Lineup | Use to show a series of pictures that each have their own title and description. Level 1 text appears in the box above the picture. Level 2 text appears below the picture. | `2008/layout/TitlePictureLineup` | 10 KB | — | — |
| 26 | Picture Lineup | Use to show a series of pictures side by side. Level 1 text covers the top of the picture. Level 2 text appears below the picture. | `2008/layout/PictureLineup` | 7 KB | — | — |
| 27 | Framed Text Picture | Use to show pictures with corresponding Level 1 text displayed in a frame. | `2009/3/layout/FramedTextPicture` | 9 KB | — | — |
| 28 | Hexagon Cluster | Use to show pictures with associated descriptive text. Small hexagons indicate the picture and text pair. Works best with small amounts of text. | `2008/layout/HexagonCluster` | 115 KB | Relationship 5 | — |
| 29 | Bubble Picture List | Use to show a series of pictures. Can contain up to eight Level 1 pictures. Unused text and pictures do not appear, but remain available if you switch layouts. Works best with small amounts of text. | `2008/layout/BubblePictureList` | 107 KB | — | — |
| 30 | Circle Picture Hierarchy | Use to show hierarchical information or reporting relationships in an organization. Pictures appear in circles and corresponding text appears next to the pictures. | `2009/layout/CirclePictureHierarchy` | 19 KB | Hierarchy 5 | — |
| 31 | Horizontal Picture List | Use to show non-sequential or grouped information with an emphasis on related pictures. The top shapes are designed to contain pictures. | `2005/8/layout/pList2` | 6 KB | List 20 | named |
| 32 | Continuous Picture List | Use to show groups of interconnected information. The circular shapes are designed to contain pictures. | `2005/8/layout/hList7` | 6 KB | List 21, Process 37, Relationship 20 | — |
| 33 | Vertical Picture List | Use to show non-sequential or grouped blocks of information. The small shapes on the left are designed to contain pictures. | `2005/8/layout/vList4` | 7 KB | List 23 | named |
| 34 | Vertical Picture Accent List | Use to show non-sequential or grouped blocks of information. The small circles are designed to contain pictures. | `2005/8/layout/vList3` | 6 KB | List 25 | — |
| 35 | Bending Picture Accent List | Use to show non-sequential or grouped blocks of information. The small circular shapes are designed to contain pictures. Works well for illustrating both Level 1 and Level 2 text. Maximizes both horizontal and vertical display space for shapes. | `2005/8/layout/bList2` | 9 KB | List 13 | — |
| 36 | Picture Accent List | Use to show grouped or related information. The small shapes on the upper corners are designed to contain pictures. Emphasizes Level 2 text over Level 1 text, and is a good choice for large amounts of Level 2 text. | `2005/8/layout/hList2` | 10 KB | List 12, Relationship 22 | — |
| 37 | Picture Accent Process | Use to show sequential steps in a task, process, or workflow. The rectangular shapes in the background are designed to contain pictures. | `2005/8/layout/hProcess10` | 8 KB | Process 6 | — |

## Timeline

[`smartart-timeline.pptx`](smartart-timeline.pptx), 9 layouts.

| # | Layout | Description | Id | Definition | Also in | Kelk |
|---|---|---|---|---|---|---|
| 1 | Bullet Timeline | Displays events in chronological order. Each event should have a date or name up to medium length and the option to add a description that can be medium or a bit longer in length. | `2024/layout/BulletTimeline` | 40 KB | Process 16 | — |
| 2 | Bullet Timeline Inverted | Displays events in chronological order with an inverted layout. Each event should have a date or name up to medium length and the option to add a description that can be medium or a bit longer in length. | `2024/layout/BulletTimelineInverted` | 40 KB | Process 17 | — |
| 3 | Alternating Circle Process | Overlapping circles with alternating sizes. | `2024/layout/AlternatingCircleProcess` | 18 KB | — | — |
| 4 | Basic Timeline | Use to show sequential steps in a task, process, or workflow, or to show timeline information. Works well with both Level 1 and Level 2 text. | `2005/8/layout/hProcess11` | 9 KB | Process 19 | yes: `timeline` (9–12 items) |
| 5 | Circle Accent Timeline | Use to show a series of events or timeline information. Level 1 text appears next to larger circular shapes. Level 2 text appears next to smaller circular shapes. | `2008/layout/CircleAccentTimeline` | 17 KB | Process 18 | — |
| 6 | Numbered Dots Horizontal | Use to show numbered steps along a horizontal line. Each step features a numbered circle with a title above and description below. Works best with 3–5 sequential items. | `2026/layout/NumberedDotsHorizontal` | 11 KB | — | yes: `steps`, `timeline numbered` |
| 7 | Numbered Dots Vertical | Use to show numbered steps along a vertical line. Each step features a numbered circle with a title and description beside it. Works best with 3–6 sequential items. | `2026/layout/NumberedDotsVertical` | 13 KB | — | yes: `timeline numbered vertical` |
| 8 | Small Dots Horizontal | Use to show a simple horizontal sequence or timeline. Small accent dots mark each point with a title above and description below. Works best with 3–5 items. | `2026/layout/SmallDotsHorizontal` | 9 KB | — | yes: `timeline` |
| 9 | Small Dots Vertical | Use to show a simple vertical sequence or timeline. Small accent dots mark each point with a title on one side and description on the other. Works best with 3–6 items. | `2026/layout/SmallDotsVertical` | 8 KB | — | yes: `timeline vertical` |

## Meet The Team

[`smartart-meet-the-team.pptx`](smartart-meet-the-team.pptx), 4 layouts.

| # | Layout | Description | Id | Definition | Also in | Kelk |
|---|---|---|---|---|---|---|
| 1 | Meet The Team | Circular photo placeholders with name and role text below. Works best for team introductions with 3-6 members. | `2024/layout/MeetTheTeam` | 9 KB | — | — |
| 2 | Meet The Team Card | Horizontal pill-shaped cards with a circular photo on the left and name plus role on the right. Ideal for team introductions arranged in a grid. | `2024/layout/MeetTheTeamCard` | 11 KB | — | — |
| 3 | Meet The Team Card Vertical | Rounded card with name and role above a circular photo that overlaps the card bottom. Works best for team introductions with 3-6 members. | `2024/layout/MeetTheTeamCardVertical` | 10 KB | — | — |
| 4 | Meet The Team Oval | Rounded rectangle photo placeholders with name and role text below. Works best for team introductions with 3-6 members. | `2024/layout/MeetTheTeamOval` | 9 KB | — | — |

## Text Card

[`smartart-text-card.pptx`](smartart-text-card.pptx), 11 layouts.

| # | Layout | Description | Id | Definition | Also in | Kelk |
|---|---|---|---|---|---|---|
| 1 | Text Card Side Line Numbered | Use to show numbered information with a vertical accent. Auto-numbered headers make it easy to reference specific items. Each item includes a side line, number, title, and body text. | `2026/layout/TextCardSideLineNumbered` | 13 KB | — | — |
| 2 | Text Card Side Line Icon | Use to present categorized information with icons. Each item features a vertical accent line, icon placeholder, title, and body text. Icons help readers quickly identify each category. | `2026/layout/TextCardSideLineIcon` | 11 KB | — | — |
| 3 | Text Card Side Line Quote | Use to highlight quotes, testimonials, or attributions. Each item features large body text with a vertical accent line and small colored source name below. | `2026/layout/TextCardSideLineQuote` | 11 KB | — | — |
| 4 | Text Card Side Line Wide Image | Use to pair large images with supporting text. Each item has a wide photo on the left with a vertical accent line, title, and body text on the right. | `2026/layout/TextCardSideLineWideImage` | 10 KB | — | — |
| 5 | Text Card Short Line | Use to present information in a clean minimal layout. Each item has a short accent line, bold title, and body text arranged in a simple vertical stack. | `2026/layout/TextCardShortLine` | 10 KB | — | — |
| 6 | Text Card Short Line Number | Use to show ordered steps or ranked items. Auto-numbered headers emphasize sequence. Each item has a short accent line, prominent number, title, and body text. | `2026/layout/TextCardShortLineNumber` | 13 KB | — | — |
| 7 | Text Card Short Line Quote | Use to highlight quotes, testimonials, or key statements. Features large body text with a short accent line and small colored attribution below. | `2026/layout/TextCardShortLineQuote` | 10 KB | — | — |
| 8 | Text Card Short Line Wide | Use to present information in a wide format that spans the full width. Each item has a short accent line above the title and body text, ideal for fewer items with longer descriptions. | `2026/layout/TextCardShortLineWide` | 9 KB | — | — |
| 9 | Horizontal Action List | Use to show non-sequential or grouped lists of information. Works well with large amounts of text. All text has the same level of emphasis, and direction is not implied. | `2024/layout/HorizontalActionList` | 6 KB | — | — |
| 10 | Numbered Card List | Use to show numbered items in a card layout. Works well for sequential steps, milestones, or key points with a prominent number and supporting text. | `2024/layout/NumberedTitleCardList#1` | 8 KB | — | — |
| 11 | Numbered Title List | Use to show sequential steps in a task, process, or workflow. Automatic numbers show the order of each step. Supports a title and description for each step. | `2024/layout/NumberedTitleList#1` | 8 KB | — | named |

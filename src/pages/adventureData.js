// Written by tools/adventures/build_scenes.py from tools/adventures/scenes.json. Do not edit by hand.

// How a dither asset is laid out. The dots' colours are at the top left, `ink` pixels to a cell;
// `gutter` rows under them comes the dots' cover, `cover` pixels to a cell, as greys from `floor`
// (no dots) to 255 (a dot in every place).
export const sheet = {"ink": 1, "cover": 2, "gutter": 16, "floor": 8}

// One entry per scene, in scroll order. Everything is in cells of the page's grid, across from the
// page's centre line and down from the top of the first photo: `x`, `y`, `width` and `height` are the
// exterior's, `cells` is the photo, and `edge` is how far in the photo breaks up into dots, on average,
// and how round its corners are. Rows take turns to `flip` the end their dots are counted from. A photo
// that shares its row has `beside`: the other photo, which of the two it is, and the row's seed.
const scenes = [
  {
    "id": "01-dunes-under-clouds",
    "number": 1,
    "title": "Dunes under clouds",
    "alt": "Clouds over a broad sand flat and a dune ridge rising to the right.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/01-dunes-under-clouds/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/01-dunes-under-clouds/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/01-dunes-under-clouds/dither.webp",
      "x": -270,
      "y": -57,
      "width": 541,
      "height": 282,
      "cells": {
        "x": -135,
        "y": 0,
        "width": 270,
        "height": 125
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false
    },
    "exteriorSmall": {
      "src": "/adventures/01-dunes-under-clouds/dither-sm.webp",
      "x": -88,
      "y": -35,
      "width": 176,
      "height": 151,
      "cells": {
        "x": -62,
        "y": 0,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "03-by-the-mountain-lake",
    "number": 3,
    "title": "By the mountain lake",
    "alt": "Anton smiling in a sun hat beside a blue mountain lake.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/03-by-the-mountain-lake/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/03-by-the-mountain-lake/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/03-by-the-mountain-lake/dither.webp",
      "x": -261,
      "y": 125,
      "width": 523,
      "height": 380,
      "cells": {
        "x": -120,
        "y": 225,
        "width": 240,
        "height": 180
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true
    },
    "exteriorSmall": {
      "src": "/adventures/03-by-the-mountain-lake/dither-sm.webp",
      "x": -88,
      "y": 65,
      "width": 176,
      "height": 195,
      "cells": {
        "x": -60,
        "y": 117,
        "width": 120,
        "height": 90
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "04-forest-on-the-slope",
    "number": 4,
    "title": "Forest on the slope",
    "alt": "A conifer-covered mountainside below blue sky and sunlit clouds.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/04-forest-on-the-slope/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/04-forest-on-the-slope/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/04-forest-on-the-slope/dither.webp",
      "x": -296,
      "y": 426,
      "width": 424,
      "height": 318,
      "cells": {
        "x": -182,
        "y": 511,
        "width": 196,
        "height": 147
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": 62,
        "y": 505,
        "width": 120,
        "height": 160,
        "second": false,
        "seed": 4
      }
    },
    "exteriorSmall": {
      "src": "/adventures/04-forest-on-the-slope/dither-sm.webp",
      "x": -88,
      "y": 215,
      "width": 176,
      "height": 195,
      "cells": {
        "x": -60,
        "y": 267,
        "width": 120,
        "height": 90
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "05-pines-above-the-creek",
    "number": 5,
    "title": "Pines above the creek",
    "alt": "Tall pines and a steep rock wall above a rocky creek bed.",
    "original": {
      "width": 3024,
      "height": 4032
    },
    "photo": {
      "src": "/adventures/05-pines-above-the-creek/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/05-pines-above-the-creek/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/05-pines-above-the-creek/dither.webp",
      "x": -72,
      "y": 441,
      "width": 392,
      "height": 293,
      "cells": {
        "x": 62,
        "y": 505,
        "width": 120,
        "height": 160
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": -182,
        "y": 511,
        "width": 196,
        "height": 147,
        "second": true,
        "seed": 4
      }
    },
    "exteriorSmall": {
      "src": "/adventures/05-pines-above-the-creek/dither-sm.webp",
      "x": -88,
      "y": 360,
      "width": 176,
      "height": 261,
      "cells": {
        "x": -54,
        "y": 417,
        "width": 108,
        "height": 144
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "06-under-the-rock-overhang",
    "number": 6,
    "title": "Under the rock overhang",
    "alt": "Anton standing under a low rock shelf beside a boulder-strewn creek.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/06-under-the-rock-overhang/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/06-under-the-rock-overhang/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/06-under-the-rock-overhang/dither.webp",
      "x": -269,
      "y": 665,
      "width": 537,
      "height": 325,
      "cells": {
        "x": -135,
        "y": 765,
        "width": 270,
        "height": 125
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true
    },
    "exteriorSmall": {
      "src": "/adventures/06-under-the-rock-overhang/dither-sm.webp",
      "x": -88,
      "y": 562,
      "width": 176,
      "height": 175,
      "cells": {
        "x": -62,
        "y": 621,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "07-boulders-in-the-creek",
    "number": 7,
    "title": "Boulders in the creek",
    "alt": "A shallow rocky creek between steep evergreen slopes and large boulders.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/07-boulders-in-the-creek/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/07-boulders-in-the-creek/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/07-boulders-in-the-creek/dither.webp",
      "x": -265,
      "y": 890,
      "width": 530,
      "height": 325,
      "cells": {
        "x": -135,
        "y": 990,
        "width": 270,
        "height": 125
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false
    },
    "exteriorSmall": {
      "src": "/adventures/07-boulders-in-the-creek/dither-sm.webp",
      "x": -88,
      "y": 679,
      "width": 176,
      "height": 175,
      "cells": {
        "x": -62,
        "y": 738,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "08-above-the-creek",
    "number": 8,
    "title": "Above the creek",
    "alt": "Anton on a sunny trail above a rocky creek and a stand of pines.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/08-above-the-creek/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/08-above-the-creek/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/08-above-the-creek/dither.webp",
      "x": -260,
      "y": 1115,
      "width": 544,
      "height": 325,
      "cells": {
        "x": -135,
        "y": 1215,
        "width": 270,
        "height": 125
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true
    },
    "exteriorSmall": {
      "src": "/adventures/08-above-the-creek/dither-sm.webp",
      "x": -88,
      "y": 796,
      "width": 176,
      "height": 175,
      "cells": {
        "x": -62,
        "y": 855,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "09-wildflowers-along-the-trail",
    "number": 9,
    "title": "Wildflowers along the trail",
    "alt": "Small purple wildflowers and green leaves beside trail rocks.",
    "original": {
      "width": 1848,
      "height": 4000
    },
    "photo": {
      "src": "/adventures/09-wildflowers-along-the-trail/photo.webp",
      "width": 737,
      "height": 1600,
      "small": "/adventures/09-wildflowers-along-the-trail/photo-sm.webp",
      "smallWidth": 479
    },
    "exterior": {
      "src": "/adventures/09-wildflowers-along-the-trail/dither.webp",
      "x": -320,
      "y": 1340,
      "width": 454,
      "height": 404,
      "cells": {
        "x": -182,
        "y": 1440,
        "width": 94,
        "height": 204
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": -40,
        "y": 1490,
        "width": 222,
        "height": 103,
        "second": false,
        "seed": 9
      }
    },
    "exteriorSmall": {
      "src": "/adventures/09-wildflowers-along-the-trail/dither-sm.webp",
      "x": -88,
      "y": 912,
      "width": 176,
      "height": 293,
      "cells": {
        "x": -40,
        "y": 972,
        "width": 80,
        "height": 173
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "10-balloon-over-the-meadow",
    "number": 10,
    "title": "Balloon over the meadow",
    "alt": "A single hot-air balloon in open sky above a grassy field and low ridge.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/10-balloon-over-the-meadow/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/10-balloon-over-the-meadow/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/10-balloon-over-the-meadow/dither.webp",
      "x": -151,
      "y": 1375,
      "width": 443,
      "height": 333,
      "cells": {
        "x": -40,
        "y": 1490,
        "width": 222,
        "height": 103
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": -182,
        "y": 1440,
        "width": 94,
        "height": 204,
        "second": true,
        "seed": 9
      }
    },
    "exteriorSmall": {
      "src": "/adventures/10-balloon-over-the-meadow/dither-sm.webp",
      "x": -88,
      "y": 1145,
      "width": 176,
      "height": 177,
      "cells": {
        "x": -62,
        "y": 1205,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "12-roadside-selfie",
    "number": 12,
    "title": "Pulled over with my cousin, mountains ahead",
    "alt": "Anton in a light T-shirt behind his cousin at a roadside pullout.",
    "original": {
      "width": 3000,
      "height": 4000
    },
    "photo": {
      "src": "/adventures/12-roadside-selfie/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/12-roadside-selfie/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/12-roadside-selfie/dither.webp",
      "x": -318,
      "y": 1683,
      "width": 392,
      "height": 290,
      "cells": {
        "x": -182,
        "y": 1744,
        "width": 120,
        "height": 160
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true,
      "beside": {
        "x": -14,
        "y": 1778,
        "width": 196,
        "height": 91,
        "second": false,
        "seed": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/12-roadside-selfie/dither-sm.webp",
      "x": -88,
      "y": 1268,
      "width": 176,
      "height": 258,
      "cells": {
        "x": -54,
        "y": 1322,
        "width": 108,
        "height": 144
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "13-standing-on-the-boulder",
    "number": 13,
    "title": "Standing on the boulder",
    "alt": "Anton in profile on a pale boulder with a steep mountain cliff behind him.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/13-standing-on-the-boulder/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/13-standing-on-the-boulder/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/13-standing-on-the-boulder/dither.webp",
      "x": -112,
      "y": 1676,
      "width": 392,
      "height": 295,
      "cells": {
        "x": -14,
        "y": 1778,
        "width": 196,
        "height": 91
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true,
      "beside": {
        "x": -182,
        "y": 1744,
        "width": 120,
        "height": 160,
        "second": true,
        "seed": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/13-standing-on-the-boulder/dither-sm.webp",
      "x": -88,
      "y": 1466,
      "width": 176,
      "height": 177,
      "cells": {
        "x": -62,
        "y": 1526,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "14-selfie-below-the-escarpment",
    "number": 14,
    "title": "Selfie below the escarpment",
    "alt": "Anton in front of a steep cliff and a rocky desert slope.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/14-selfie-below-the-escarpment/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/14-selfie-below-the-escarpment/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/14-selfie-below-the-escarpment/dither.webp",
      "x": -303,
      "y": 1934,
      "width": 468,
      "height": 347,
      "cells": {
        "x": -182,
        "y": 2023,
        "width": 222,
        "height": 166
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": 88,
        "y": 2004,
        "width": 94,
        "height": 204,
        "second": false,
        "seed": 14
      }
    },
    "exteriorSmall": {
      "src": "/adventures/14-selfie-below-the-escarpment/dither-sm.webp",
      "x": -88,
      "y": 1595,
      "width": 176,
      "height": 188,
      "cells": {
        "x": -60,
        "y": 1643,
        "width": 120,
        "height": 90
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "15-bird-on-a-branch",
    "number": 15,
    "title": "Bird on a branch",
    "alt": "A small bird perched on a bare twig against clear blue sky.",
    "original": {
      "width": 1848,
      "height": 4000
    },
    "photo": {
      "src": "/adventures/15-bird-on-a-branch/photo.webp",
      "width": 737,
      "height": 1600,
      "small": "/adventures/15-bird-on-a-branch/photo-sm.webp",
      "smallWidth": 479
    },
    "exterior": {
      "src": "/adventures/15-bird-on-a-branch/dither.webp",
      "x": -131,
      "y": 1904,
      "width": 451,
      "height": 404,
      "cells": {
        "x": 88,
        "y": 2004,
        "width": 94,
        "height": 204
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": -182,
        "y": 2023,
        "width": 222,
        "height": 166,
        "second": true,
        "seed": 14
      }
    },
    "exteriorSmall": {
      "src": "/adventures/15-bird-on-a-branch/dither-sm.webp",
      "x": -88,
      "y": 1733,
      "width": 176,
      "height": 293,
      "cells": {
        "x": -40,
        "y": 1793,
        "width": 80,
        "height": 173
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "16-portrait-above-the-scrubland",
    "number": 16,
    "title": "Portrait above the scrubland",
    "alt": "Anton wearing a sun hat in front of a broad dry plain.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/16-portrait-above-the-scrubland/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/16-portrait-above-the-scrubland/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/16-portrait-above-the-scrubland/dither.webp",
      "x": -270,
      "y": 2208,
      "width": 541,
      "height": 325,
      "cells": {
        "x": -135,
        "y": 2308,
        "width": 270,
        "height": 125
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true
    },
    "exteriorSmall": {
      "src": "/adventures/16-portrait-above-the-scrubland/dither-sm.webp",
      "x": -88,
      "y": 1967,
      "width": 176,
      "height": 175,
      "cells": {
        "x": -62,
        "y": 2026,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "17-stone-amphitheater",
    "number": 17,
    "title": "The stone amphitheater",
    "alt": "Anton heading toward semicircular rows of stone seats outside a cavern.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/17-stone-amphitheater/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/17-stone-amphitheater/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/17-stone-amphitheater/dither.webp",
      "x": -272,
      "y": 2433,
      "width": 544,
      "height": 325,
      "cells": {
        "x": -135,
        "y": 2533,
        "width": 270,
        "height": 125
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false
    },
    "exteriorSmall": {
      "src": "/adventures/17-stone-amphitheater/dither-sm.webp",
      "x": -88,
      "y": 2084,
      "width": 176,
      "height": 175,
      "cells": {
        "x": -62,
        "y": 2143,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "18-natural-cave-entrance",
    "number": 18,
    "title": "Natural cave entrance",
    "alt": "A shadowed cave entrance below a sunlit rock shelf and low plants.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/18-natural-cave-entrance/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/18-natural-cave-entrance/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/18-natural-cave-entrance/dither.webp",
      "x": -270,
      "y": 2658,
      "width": 539,
      "height": 325,
      "cells": {
        "x": -135,
        "y": 2758,
        "width": 270,
        "height": 125
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true
    },
    "exteriorSmall": {
      "src": "/adventures/18-natural-cave-entrance/dither-sm.webp",
      "x": -88,
      "y": 2201,
      "width": 176,
      "height": 175,
      "cells": {
        "x": -62,
        "y": 2260,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "19-rail-into-the-cavern",
    "number": 19,
    "title": "Rail into the cavern",
    "alt": "A curving handrail along a dim underground trail between large rocks.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/19-rail-into-the-cavern/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/19-rail-into-the-cavern/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/19-rail-into-the-cavern/dither.webp",
      "x": -271,
      "y": 2883,
      "width": 541,
      "height": 325,
      "cells": {
        "x": -135,
        "y": 2983,
        "width": 270,
        "height": 125
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false
    },
    "exteriorSmall": {
      "src": "/adventures/19-rail-into-the-cavern/dither-sm.webp",
      "x": -88,
      "y": 2318,
      "width": 176,
      "height": 175,
      "cells": {
        "x": -62,
        "y": 2377,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "20-sweep-of-stalactites",
    "number": 20,
    "title": "A sweep of stalactites",
    "alt": "Illuminated limestone stalactites hanging above a curving cave walkway.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/20-sweep-of-stalactites/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/20-sweep-of-stalactites/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/20-sweep-of-stalactites/dither.webp",
      "x": -261,
      "y": 3108,
      "width": 528,
      "height": 325,
      "cells": {
        "x": -135,
        "y": 3208,
        "width": 270,
        "height": 125
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true
    },
    "exteriorSmall": {
      "src": "/adventures/20-sweep-of-stalactites/dither-sm.webp",
      "x": -88,
      "y": 2435,
      "width": 176,
      "height": 175,
      "cells": {
        "x": -62,
        "y": 2494,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "21-beneath-the-cavern-ceiling",
    "number": 21,
    "title": "Beneath the cavern ceiling",
    "alt": "Anton standing beneath a tall, lit limestone column inside the cavern.",
    "original": {
      "width": 1848,
      "height": 2464
    },
    "photo": {
      "src": "/adventures/21-beneath-the-cavern-ceiling/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/21-beneath-the-cavern-ceiling/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/21-beneath-the-cavern-ceiling/dither.webp",
      "x": -320,
      "y": 3333,
      "width": 502,
      "height": 390,
      "cells": {
        "x": 40,
        "y": 3433,
        "width": 142,
        "height": 190
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false
    },
    "exteriorSmall": {
      "src": "/adventures/21-beneath-the-cavern-ceiling/dither-sm.webp",
      "x": -88,
      "y": 2551,
      "width": 157,
      "height": 264,
      "cells": {
        "x": -39,
        "y": 2611,
        "width": 108,
        "height": 144
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "22-backlit-cavern-chamber",
    "number": 22,
    "title": "Backlit cavern chamber",
    "alt": "Dark cave formations silhouetted against a lit limestone chamber.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/22-backlit-cavern-chamber/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/22-backlit-cavern-chamber/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/22-backlit-cavern-chamber/dither.webp",
      "x": -292,
      "y": 3663,
      "width": 443,
      "height": 326,
      "cells": {
        "x": -182,
        "y": 3742,
        "width": 222,
        "height": 166
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true,
      "beside": {
        "x": 88,
        "y": 3723,
        "width": 94,
        "height": 204,
        "second": false,
        "seed": 22
      }
    },
    "exteriorSmall": {
      "src": "/adventures/22-backlit-cavern-chamber/dither-sm.webp",
      "x": -88,
      "y": 2772,
      "width": 176,
      "height": 177,
      "cells": {
        "x": -60,
        "y": 2815,
        "width": 120,
        "height": 90
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "23-lit-pocket-in-the-cavern",
    "number": 23,
    "title": "A lit pocket in the cavern",
    "alt": "A bright cluster of cave formations seen through a dark opening.",
    "original": {
      "width": 1848,
      "height": 4000
    },
    "photo": {
      "src": "/adventures/23-lit-pocket-in-the-cavern/photo.webp",
      "width": 737,
      "height": 1600,
      "small": "/adventures/23-lit-pocket-in-the-cavern/photo-sm.webp",
      "smallWidth": 479
    },
    "exterior": {
      "src": "/adventures/23-lit-pocket-in-the-cavern/dither.webp",
      "x": -137,
      "y": 3623,
      "width": 457,
      "height": 404,
      "cells": {
        "x": 88,
        "y": 3723,
        "width": 94,
        "height": 204
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true,
      "beside": {
        "x": -182,
        "y": 3742,
        "width": 222,
        "height": 166,
        "second": true,
        "seed": 22
      }
    },
    "exteriorSmall": {
      "src": "/adventures/23-lit-pocket-in-the-cavern/dither-sm.webp",
      "x": -88,
      "y": 2905,
      "width": 176,
      "height": 293,
      "cells": {
        "x": -40,
        "y": 2965,
        "width": 80,
        "height": 173
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "24-cactus-in-the-dust",
    "number": 24,
    "title": "Cactus in the dust",
    "alt": "Two small cactus stems growing in dusty ground among straw and brush.",
    "original": {
      "width": 1848,
      "height": 4000
    },
    "photo": {
      "src": "/adventures/24-cactus-in-the-dust/photo.webp",
      "width": 737,
      "height": 1600,
      "small": "/adventures/24-cactus-in-the-dust/photo-sm.webp",
      "smallWidth": 479
    },
    "exterior": {
      "src": "/adventures/24-cactus-in-the-dust/dither.webp",
      "x": -320,
      "y": 3967,
      "width": 423,
      "height": 342,
      "cells": {
        "x": -182,
        "y": 4027,
        "width": 94,
        "height": 204
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": -40,
        "y": 4077,
        "width": 222,
        "height": 103,
        "second": false,
        "seed": 24
      }
    },
    "exteriorSmall": {
      "src": "/adventures/24-cactus-in-the-dust/dither-sm.webp",
      "x": -88,
      "y": 3147,
      "width": 176,
      "height": 284,
      "cells": {
        "x": -40,
        "y": 3198,
        "width": 80,
        "height": 173
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "25-tree-below-the-red-cliffs",
    "number": 25,
    "title": "Tree below the red cliffs",
    "alt": "A low tree in a tan clearing with red cliffs and blue sky behind it.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/25-tree-below-the-red-cliffs/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/25-tree-below-the-red-cliffs/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/25-tree-below-the-red-cliffs/dither.webp",
      "x": -144,
      "y": 3963,
      "width": 435,
      "height": 331,
      "cells": {
        "x": -40,
        "y": 4077,
        "width": 222,
        "height": 103
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": -182,
        "y": 4027,
        "width": 94,
        "height": 204,
        "second": true,
        "seed": 24
      }
    },
    "exteriorSmall": {
      "src": "/adventures/25-tree-below-the-red-cliffs/dither-sm.webp",
      "x": -88,
      "y": 3371,
      "width": 176,
      "height": 177,
      "cells": {
        "x": -62,
        "y": 3431,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "26-long-view-across-the-canyon",
    "number": 26,
    "title": "Long view across the canyon",
    "alt": "A broad dry canyon stretching to a flat distant rim under large clouds.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/26-long-view-across-the-canyon/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/26-long-view-across-the-canyon/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/26-long-view-across-the-canyon/dither.webp",
      "x": -268,
      "y": 4231,
      "width": 539,
      "height": 325,
      "cells": {
        "x": -135,
        "y": 4331,
        "width": 270,
        "height": 125
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true
    },
    "exteriorSmall": {
      "src": "/adventures/26-long-view-across-the-canyon/dither-sm.webp",
      "x": -88,
      "y": 3490,
      "width": 176,
      "height": 174,
      "cells": {
        "x": -62,
        "y": 3548,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "27-on-the-canyon-trail",
    "number": 27,
    "title": "On the canyon trail",
    "alt": "Anton standing on a sunny trail among pines beneath a rocky slope.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/27-on-the-canyon-trail/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/27-on-the-canyon-trail/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/27-on-the-canyon-trail/dither.webp",
      "x": -270,
      "y": 4456,
      "width": 539,
      "height": 325,
      "cells": {
        "x": -135,
        "y": 4556,
        "width": 270,
        "height": 125
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false
    },
    "exteriorSmall": {
      "src": "/adventures/27-on-the-canyon-trail/dither-sm.webp",
      "x": -88,
      "y": 3606,
      "width": 176,
      "height": 175,
      "cells": {
        "x": -62,
        "y": 3665,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "29-looking-out-from-the-cliff",
    "number": 29,
    "title": "Looking out from the cliff",
    "alt": "View past a curved rock wall into a green valley with stone formations below.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/29-looking-out-from-the-cliff/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/29-looking-out-from-the-cliff/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/29-looking-out-from-the-cliff/dither.webp",
      "x": -225,
      "y": 4715,
      "width": 451,
      "height": 338,
      "cells": {
        "x": -120,
        "y": 4781,
        "width": 240,
        "height": 180
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true
    },
    "exteriorSmall": {
      "src": "/adventures/29-looking-out-from-the-cliff/dither-sm.webp",
      "x": -88,
      "y": 3749,
      "width": 176,
      "height": 169,
      "cells": {
        "x": -60,
        "y": 3782,
        "width": 120,
        "height": 90
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "30-inside-a-cliff-opening",
    "number": 30,
    "title": "Inside a cliff opening",
    "alt": "Anton sitting inside a deep cliff opening overlooking a green canyon.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/30-inside-a-cliff-opening/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/30-inside-a-cliff-opening/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/30-inside-a-cliff-opening/dither.webp",
      "x": -280,
      "y": 4992,
      "width": 391,
      "height": 296,
      "cells": {
        "x": -182,
        "y": 5095,
        "width": 196,
        "height": 91
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": 62,
        "y": 5061,
        "width": 120,
        "height": 160,
        "second": false,
        "seed": 30
      }
    },
    "exteriorSmall": {
      "src": "/adventures/30-inside-a-cliff-opening/dither-sm.webp",
      "x": -88,
      "y": 3872,
      "width": 176,
      "height": 177,
      "cells": {
        "x": -62,
        "y": 3932,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "31-looking-up-the-cliff",
    "number": 31,
    "title": "Looking up the cliff",
    "alt": "Small openings in a tall rough cliff face seen from below under dramatic clouds.",
    "original": {
      "width": 3024,
      "height": 4032
    },
    "photo": {
      "src": "/adventures/31-looking-up-the-cliff/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/31-looking-up-the-cliff/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/31-looking-up-the-cliff/dither.webp",
      "x": -99,
      "y": 4976,
      "width": 419,
      "height": 330,
      "cells": {
        "x": 62,
        "y": 5061,
        "width": 120,
        "height": 160
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": -182,
        "y": 5095,
        "width": 196,
        "height": 91,
        "second": true,
        "seed": 30
      }
    },
    "exteriorSmall": {
      "src": "/adventures/31-looking-up-the-cliff/dither-sm.webp",
      "x": -88,
      "y": 3989,
      "width": 176,
      "height": 264,
      "cells": {
        "x": -54,
        "y": 4049,
        "width": 108,
        "height": 144
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "32-storm-over-the-mesa",
    "number": 32,
    "title": "Storm over the mesa",
    "alt": "Low dark clouds over a flat-topped mesa and sparse dry grass.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/32-storm-over-the-mesa/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/32-storm-over-the-mesa/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/32-storm-over-the-mesa/dither.webp",
      "x": -260,
      "y": 5221,
      "width": 521,
      "height": 380,
      "cells": {
        "x": -120,
        "y": 5321,
        "width": 240,
        "height": 180
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true
    },
    "exteriorSmall": {
      "src": "/adventures/32-storm-over-the-mesa/dither-sm.webp",
      "x": -88,
      "y": 4201,
      "width": 176,
      "height": 194,
      "cells": {
        "x": -60,
        "y": 4253,
        "width": 120,
        "height": 90
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "33-arms-wide-at-the-overlook",
    "number": 33,
    "title": "Arms wide at the overlook",
    "alt": "Anton with arms outstretched in front of pale and red canyon walls.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/33-arms-wide-at-the-overlook/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/33-arms-wide-at-the-overlook/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/33-arms-wide-at-the-overlook/dither.webp",
      "x": -269,
      "y": 5501,
      "width": 539,
      "height": 325,
      "cells": {
        "x": -135,
        "y": 5601,
        "width": 270,
        "height": 125
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false
    },
    "exteriorSmall": {
      "src": "/adventures/33-arms-wide-at-the-overlook/dither-sm.webp",
      "x": -88,
      "y": 4344,
      "width": 176,
      "height": 175,
      "cells": {
        "x": -62,
        "y": 4403,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "34-sky-between-red-rocks",
    "number": 34,
    "title": "Sky between red rocks",
    "alt": "Blue sky and bright clouds between two angular red sandstone outcrops.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/34-sky-between-red-rocks/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/34-sky-between-red-rocks/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/34-sky-between-red-rocks/dither.webp",
      "x": -252,
      "y": 5726,
      "width": 511,
      "height": 325,
      "cells": {
        "x": -135,
        "y": 5826,
        "width": 270,
        "height": 125
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true
    },
    "exteriorSmall": {
      "src": "/adventures/34-sky-between-red-rocks/dither-sm.webp",
      "x": -88,
      "y": 4466,
      "width": 176,
      "height": 170,
      "cells": {
        "x": -62,
        "y": 4520,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "35-sandstone-ledge",
    "number": 35,
    "title": "Standing on the sandstone ledge",
    "alt": "Anton on a foreground ledge opposite a steep red sandstone fin.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/35-sandstone-ledge/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/35-sandstone-ledge/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/35-sandstone-ledge/dither.webp",
      "x": -269,
      "y": 5951,
      "width": 539,
      "height": 325,
      "cells": {
        "x": -135,
        "y": 6051,
        "width": 270,
        "height": 125
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false
    },
    "exteriorSmall": {
      "src": "/adventures/35-sandstone-ledge/dither-sm.webp",
      "x": -88,
      "y": 4578,
      "width": 176,
      "height": 175,
      "cells": {
        "x": -62,
        "y": 4637,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "36-road-through-the-pines",
    "number": 36,
    "title": "Road through the pines",
    "alt": "An asphalt road curving through forested slopes under a bright cloud.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/36-road-through-the-pines/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/36-road-through-the-pines/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/36-road-through-the-pines/dither.webp",
      "x": -259,
      "y": 6176,
      "width": 520,
      "height": 380,
      "cells": {
        "x": -120,
        "y": 6276,
        "width": 240,
        "height": 180
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true
    },
    "exteriorSmall": {
      "src": "/adventures/36-road-through-the-pines/dither-sm.webp",
      "x": -88,
      "y": 4702,
      "width": 176,
      "height": 194,
      "cells": {
        "x": -60,
        "y": 4754,
        "width": 120,
        "height": 90
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "38-midair-on-the-dunes",
    "number": 38,
    "title": "Midair on the dunes",
    "alt": "Anton jumping above the sand with his arms spread under a cloudy sky.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/38-midair-on-the-dunes/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/38-midair-on-the-dunes/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/38-midair-on-the-dunes/dither.webp",
      "x": -267,
      "y": 6456,
      "width": 535,
      "height": 325,
      "cells": {
        "x": -135,
        "y": 6556,
        "width": 270,
        "height": 125
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false
    },
    "exteriorSmall": {
      "src": "/adventures/38-midair-on-the-dunes/dither-sm.webp",
      "x": -88,
      "y": 4845,
      "width": 176,
      "height": 175,
      "cells": {
        "x": -62,
        "y": 4904,
        "width": 124,
        "height": 57
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "39-photographing-the-dunes",
    "number": 39,
    "title": "Photographing the dunes",
    "alt": "Anton holding up his phone with a sunlit dune rising behind him.",
    "original": {
      "width": 1848,
      "height": 2464
    },
    "photo": {
      "src": "/adventures/39-photographing-the-dunes/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/39-photographing-the-dunes/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/39-photographing-the-dunes/dither.webp",
      "x": -320,
      "y": 6694,
      "width": 419,
      "height": 333,
      "cells": {
        "x": -182,
        "y": 6781,
        "width": 120,
        "height": 160
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true,
      "beside": {
        "x": -14,
        "y": 6787,
        "width": 196,
        "height": 147,
        "second": false,
        "seed": 39
      }
    },
    "exteriorSmall": {
      "src": "/adventures/39-photographing-the-dunes/dither-sm.webp",
      "x": -88,
      "y": 4961,
      "width": 176,
      "height": 264,
      "cells": {
        "x": -54,
        "y": 5021,
        "width": 108,
        "height": 144
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "40-above-the-forested-canyon",
    "number": 40,
    "title": "Above the forested canyon",
    "alt": "A sheer pale bluff overlooking a deep evergreen canyon beneath clouds.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/40-above-the-forested-canyon/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/40-above-the-forested-canyon/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/40-above-the-forested-canyon/dither.webp",
      "x": -107,
      "y": 6734,
      "width": 382,
      "height": 284,
      "cells": {
        "x": -14,
        "y": 6787,
        "width": 196,
        "height": 147
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true,
      "beside": {
        "x": -182,
        "y": 6781,
        "width": 120,
        "height": 160,
        "second": true,
        "seed": 39
      }
    },
    "exteriorSmall": {
      "src": "/adventures/40-above-the-forested-canyon/dither-sm.webp",
      "x": -88,
      "y": 5193,
      "width": 176,
      "height": 173,
      "cells": {
        "x": -60,
        "y": 5225,
        "width": 120,
        "height": 90
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "41-two-above-the-canyon",
    "number": 41,
    "title": "With my cousin at Last Chance Mine, Colorado",
    "alt": "Anton and his cousin beside an overlook railing above a forested canyon.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/41-two-above-the-canyon/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/41-two-above-the-canyon/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/41-two-above-the-canyon/dither.webp",
      "x": -290,
      "y": 6963,
      "width": 415,
      "height": 315,
      "cells": {
        "x": -182,
        "y": 7047,
        "width": 196,
        "height": 147
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": 62,
        "y": 7041,
        "width": 120,
        "height": 160,
        "second": false,
        "seed": 41
      }
    },
    "exteriorSmall": {
      "src": "/adventures/41-two-above-the-canyon/dither-sm.webp",
      "x": -88,
      "y": 5324,
      "width": 176,
      "height": 192,
      "cells": {
        "x": -60,
        "y": 5375,
        "width": 120,
        "height": 90
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "42-underground-tunnel",
    "number": 42,
    "title": "Underground tunnel",
    "alt": "A dim rough-rock tunnel leading to a small patch of light.",
    "original": {
      "width": 3024,
      "height": 4032
    },
    "photo": {
      "src": "/adventures/42-underground-tunnel/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/42-underground-tunnel/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/42-underground-tunnel/dither.webp",
      "x": -100,
      "y": 6955,
      "width": 420,
      "height": 333,
      "cells": {
        "x": 62,
        "y": 7041,
        "width": 120,
        "height": 160
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": -182,
        "y": 7047,
        "width": 196,
        "height": 147,
        "second": true,
        "seed": 41
      }
    },
    "exteriorSmall": {
      "src": "/adventures/42-underground-tunnel/dither-sm.webp",
      "x": -88,
      "y": 5465,
      "width": 176,
      "height": 264,
      "cells": {
        "x": -54,
        "y": 5525,
        "width": 108,
        "height": 144
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "43-red-cliff-selfie",
    "number": 43,
    "title": "Red-cliff selfie",
    "alt": "Anton in front of red cliffs, shade trees, and a picnic area.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/43-red-cliff-selfie/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/43-red-cliff-selfie/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/43-red-cliff-selfie/dither.webp",
      "x": -262,
      "y": 7201,
      "width": 524,
      "height": 380,
      "cells": {
        "x": -120,
        "y": 7301,
        "width": 240,
        "height": 180
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true
    },
    "exteriorSmall": {
      "src": "/adventures/43-red-cliff-selfie/dither-sm.webp",
      "x": -88,
      "y": 5677,
      "width": 176,
      "height": 195,
      "cells": {
        "x": -60,
        "y": 5729,
        "width": 120,
        "height": 90
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "44-adobe-lined-street",
    "number": 44,
    "title": "Adobe-lined street",
    "alt": "A leafy tree shading an adobe-lined street beneath a vivid blue sky.",
    "original": {
      "width": 3024,
      "height": 4032
    },
    "photo": {
      "src": "/adventures/44-adobe-lined-street/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/44-adobe-lined-street/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/44-adobe-lined-street/dither.webp",
      "x": -320,
      "y": 7496,
      "width": 419,
      "height": 330,
      "cells": {
        "x": -182,
        "y": 7581,
        "width": 120,
        "height": 160
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": -14,
        "y": 7587,
        "width": 196,
        "height": 147,
        "second": false,
        "seed": 44
      }
    },
    "exteriorSmall": {
      "src": "/adventures/44-adobe-lined-street/dither-sm.webp",
      "x": -88,
      "y": 5819,
      "width": 176,
      "height": 264,
      "cells": {
        "x": -54,
        "y": 5879,
        "width": 108,
        "height": 144
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "45-purple-roadside-plant",
    "number": 45,
    "title": "Purple roadside plant",
    "alt": "A dense cluster of gray-green stems with tiny purple blooms in dry ground.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/45-purple-roadside-plant/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/45-purple-roadside-plant/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/45-purple-roadside-plant/dither.webp",
      "x": -128,
      "y": 7501,
      "width": 424,
      "height": 319,
      "cells": {
        "x": -14,
        "y": 7587,
        "width": 196,
        "height": 147
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": -182,
        "y": 7581,
        "width": 120,
        "height": 160,
        "second": true,
        "seed": 44
      }
    },
    "exteriorSmall": {
      "src": "/adventures/45-purple-roadside-plant/dither-sm.webp",
      "x": -88,
      "y": 6031,
      "width": 176,
      "height": 194,
      "cells": {
        "x": -60,
        "y": 6083,
        "width": 120,
        "height": 90
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "46-selfie-beside-a-cascade",
    "number": 46,
    "title": "Selfie beside a cascade",
    "alt": "Anton smiling in a sun hat beside a cascade and red-brown rocks.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/46-selfie-beside-a-cascade/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/46-selfie-beside-a-cascade/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/46-selfie-beside-a-cascade/dither.webp",
      "x": -262,
      "y": 7741,
      "width": 524,
      "height": 380,
      "cells": {
        "x": -120,
        "y": 7841,
        "width": 240,
        "height": 180
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true
    },
    "exteriorSmall": {
      "src": "/adventures/46-selfie-beside-a-cascade/dither-sm.webp",
      "x": -88,
      "y": 6180,
      "width": 176,
      "height": 196,
      "cells": {
        "x": -60,
        "y": 6233,
        "width": 120,
        "height": 90
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "47-turquoise-swimming-hole",
    "number": 47,
    "title": "Turquoise swimming hole",
    "alt": "A clear turquoise pool surrounded by rocky ledges, with floating buoys.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/47-turquoise-swimming-hole/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/47-turquoise-swimming-hole/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/47-turquoise-swimming-hole/dither.webp",
      "x": -241,
      "y": 8034,
      "width": 481,
      "height": 356,
      "cells": {
        "x": -120,
        "y": 8121,
        "width": 240,
        "height": 180
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false
    },
    "exteriorSmall": {
      "src": "/adventures/47-turquoise-swimming-hole/dither-sm.webp",
      "x": -88,
      "y": 6340,
      "width": 176,
      "height": 177,
      "cells": {
        "x": -60,
        "y": 6383,
        "width": 120,
        "height": 90
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "48-sunlight-on-blue-water",
    "number": 48,
    "title": "Sunlight on blue water",
    "alt": "Sun reflected in deep blue water beside pale rock and a few floating buoys.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/48-sunlight-on-blue-water/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/48-sunlight-on-blue-water/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/48-sunlight-on-blue-water/dither.webp",
      "x": -254,
      "y": 8301,
      "width": 511,
      "height": 380,
      "cells": {
        "x": -120,
        "y": 8401,
        "width": 240,
        "height": 180
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": true
    },
    "exteriorSmall": {
      "src": "/adventures/48-sunlight-on-blue-water/dither-sm.webp",
      "x": -88,
      "y": 6481,
      "width": 176,
      "height": 194,
      "cells": {
        "x": -60,
        "y": 6533,
        "width": 120,
        "height": 90
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  },
  {
    "id": "49-highway-under-open-sky",
    "number": 49,
    "title": "Highway under open sky",
    "alt": "A highway viewed through a windshield under a blue sky scattered with clouds.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/49-highway-under-open-sky/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/49-highway-under-open-sky/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/49-highway-under-open-sky/dither.webp",
      "x": -293,
      "y": 8602,
      "width": 419,
      "height": 318,
      "cells": {
        "x": -182,
        "y": 8687,
        "width": 196,
        "height": 147
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": 62,
        "y": 8681,
        "width": 120,
        "height": 160,
        "second": false,
        "seed": 49
      }
    },
    "exteriorSmall": {
      "src": "/adventures/49-highway-under-open-sky/dither-sm.webp",
      "x": -88,
      "y": 6631,
      "width": 176,
      "height": 194,
      "cells": {
        "x": -60,
        "y": 6683,
        "width": 120,
        "height": 90
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": false
    }
  },
  {
    "id": "50-last-light-on-the-highway",
    "number": 50,
    "title": "Last light on the highway",
    "alt": "A road curving toward dark hills beneath luminous late-day clouds.",
    "original": {
      "width": 3024,
      "height": 4032
    },
    "photo": {
      "src": "/adventures/50-last-light-on-the-highway/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/50-last-light-on-the-highway/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/50-last-light-on-the-highway/dither.webp",
      "x": -76,
      "y": 8611,
      "width": 396,
      "height": 299,
      "cells": {
        "x": 62,
        "y": 8681,
        "width": 120,
        "height": 160
      },
      "edge": {
        "band": 9,
        "corner": 12
      },
      "flip": false,
      "beside": {
        "x": -182,
        "y": 8687,
        "width": 196,
        "height": 147,
        "second": true,
        "seed": 49
      }
    },
    "exteriorSmall": {
      "src": "/adventures/50-last-light-on-the-highway/dither-sm.webp",
      "x": -88,
      "y": 6773,
      "width": 176,
      "height": 266,
      "cells": {
        "x": -54,
        "y": 6833,
        "width": 108,
        "height": 144
      },
      "edge": {
        "band": 5,
        "corner": 6
      },
      "flip": true
    }
  }
]

export default scenes

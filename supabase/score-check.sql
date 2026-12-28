-- PISTONWAVE: the database works out every expedition result itself, so a faked score is overwritten.
-- Run once in Supabase (SQL Editor > New query > paste > Run). Safe to run again.
-- Run it again whenever cars or briefs are added, or new cars will not save.
-- Made from the game's own code: 70 briefs, 208 cars.

create table if not exists public.exp_cars (
  id integer primary key, tough float8 not null, grip float8 not null, high float8 not null,
  light float8 not null, pull float8 not null, rules text[] not null
);
alter table public.exp_cars enable row level security;   -- nobody reads or writes it from the site

insert into public.exp_cars (id, tough, grip, high, light, pull, rules) values
(150,0.79,0.55,0.45,0.55,1,'{any,three,long,old}'),
(151,0.714,0.9,0.45,0.7,0.9864253393665159,'{any,long,japan,old}'),
(152,0.608,0.4,0.45,0.34,0.6839121190644932,'{any,three,long,rwd,old,two,german}'),
(153,0.73,0.4,0.45,0.68,0.5882352941176471,'{any,three,rwd,saloon,old,german}'),
(158,0.5900000000000001,0.4,0.45,0.82,0.6879361914257228,'{any,rwd,drop,old,german}'),
(159,0.8019999999999999,0.4,0.45,0.675,0.8568257491675916,'{any,three,rwd,drop,old,german}'),
(160,0.372,0.4,0.45,0.18,0.9372979961215254,'{any,three,rwd,saloon,british,old}'),
(161,0.584,0.9,0.45,0.3,1,'{any,three,saloon,german}'),
(166,0.498,0.55,0.45,0.915,0.8240715641095148,'{any,hatch,british,old}'),
(167,0.274,0.55,0.45,1,0.5228758169934641,'{any,three,hatch,british,old}'),
(170,0.364,0.55,0.45,1,0.7549543881723813,'{any,hatch}'),
(173,0.758,0.4,0.45,0.92,0.7625272331154683,'{any,rwd,japan,drop,old}'),
(181,0.6140000000000001,0.55,0.45,0.55,0.9127789046653144,'{any,three,hatch,old}'),
(182,0.30400000000000005,0.55,0.45,0.5,0.7843137254901962,'{any,three,saloon,old,two}'),
(186,0.808,0.55,0.45,0.7,0.904977375565611,'{any,three,japan,drop,old,two}'),
(191,0.24400000000000002,0.55,0.45,1,0.28913260219341974,'{any,hatch,old}'),
(193,0.516,0.4,0.45,0.16,0.8184143222506394,'{any,three,rwd,japan,saloon,old,two}'),
(194,0.8160000000000001,0.4,0.45,0.39,1,'{any,rwd,japan,drop,old}'),
(197,0.572,0.9,0.45,0.38,0.9477124183006536,'{any,saloon,old,german}'),
(198,0.582,0.4,0.45,1,0.5956813104988831,'{any,three,rwd,drop}'),
(199,0.5519999999999999,0.9,1,0,0.5828877005347594,'{any,british,old}'),
(200,0.534,0.9,1,0.02,0.5407011289364231,'{any,three,british,old}'),
(203,0.644,0.55,0.45,0.47,0.9611687812379854,'{any,three,saloon}'),
(204,0.40199999999999997,0.4,0.45,0.285,1,'{any,rwd,saloon,british}'),
(205,0.354,0.4,0.45,0.25,0.8369747899159665,'{any,rwd,saloon,british,old}'),
(206,0.378,0.4,0.45,0.245,1,'{any,rwd,saloon,british,old}'),
(207,0.31999999999999995,0.4,0.45,0.455,0.6777079763944414,'{any,three,rwd,saloon,british}'),
(208,0.77,0.55,0.45,0.67,0.7961079168509508,'{any,hatch}'),
(209,0.526,0.55,0.45,0.665,0.8371888081075125,'{any,drop,british}'),
(211,0.614,0.55,0.45,0.565,0.8403361344537815,'{any,long}'),
(213,0.638,0.55,0.45,0.57,0.925545043192102,'{any,drop,old}'),
(214,0.508,0.4,0.45,0.45,0.7969639468690703,'{any,three,rwd,saloon,british,old,two}'),
(215,0.8200000000000001,0.55,0.45,0.3,0.7093425605536332,'{any,three,japan,saloon,old}'),
(216,0.49600000000000005,0.55,0.45,0.525,0.773678963110668,'{any,drop,old}'),
(220,0.35200000000000004,0.55,0.45,0.54,0.765511684125705,'{any,hatch,old}'),
(277,0.588,0.55,0.45,0.7,1,'{any,saloon}'),
(293,0.782,0.4,0.45,0.69,1,'{any,rwd,japan,drop}'),
(321,0.528,0.55,0.45,0.91,1,'{any,japan,drop,old}'),
(397,0.602,0.55,0.45,0.926,0.6846313944572242,'{any,drop,old}'),
(398,0.638,0.55,0.45,0.725,0.7843137254901962,'{any,hatch}'),
(399,0.614,0.55,0.45,1,0.39434768320736113,'{any,three,hatch,two}'),
(400,0.638,0.55,0.45,0.97,0.4283266704740148,'{any,three,hatch,two}'),
(407,0.5780000000000001,0.55,0.45,0.655,0.8746993221080255,'{any,saloon,old}'),
(409,0.65,0.55,0.45,0.931,0.5502668794365266,'{any,hatch,fresh}'),
(413,0.44200000000000006,0.55,0.45,1,0.7173601147776184,'{any,hatch,british,old}'),
(414,0.502,0.55,0.45,1,0.6678921568627452,'{any,three,hatch,british,old}'),
(415,0.532,0.55,0.45,0.975,0.37302725968436157,'{any,three,hatch,british,two}'),
(417,0.47800000000000004,0.55,0.45,0.8,0.7352941176470589,'{any,three,saloon,british,old,two}'),
(419,0.532,0.55,0.45,0.615,0.8494372478233171,'{any,hatch,british}'),
(423,0.514,0.55,0.45,0.61,0.7194244604316546,'{any,three,saloon,british,two}'),
(425,0.48400000000000004,0.4,0.45,0.505,0.8302183749754084,'{any,three,rwd,saloon,british,old}'),
(436,0.57,0.55,0.45,1,0.4056795131845841,'{any,three,hatch,two}'),
(439,0.504,0.55,0.45,0.98,0.790080738177624,'{any,hatch,old}'),
(440,0.5519999999999999,0.55,0.45,0.65,0.6100217864923747,'{any,three,saloon,old,two}'),
(441,0.576,0.55,0.45,0.49,0.806388780677834,'{any,three,long,two}'),
(448,0.47800000000000004,0.55,0.45,1,0.5252100840336135,'{any,three,hatch,old}'),
(452,0.532,0.55,0.45,0.99,0.34944670937682,'{any,three,hatch,two}'),
(455,0.502,0.55,0.45,0.605,0.8728652751423149,'{any,drop,old}'),
(458,0.508,0.55,0.45,1,0.38737446197991393,'{any,three,hatch,old,two}'),
(461,0.55,0.55,0.45,0.53,0.5602240896358542,'{any,three,drop,fresh}'),
(470,0.594,0.55,0.45,0.84,0.3803245436105477,'{any,hatch,british,fresh}'),
(485,0.6,0.55,0.45,1,0.43758967001434723,'{any,three,hatch,two,fresh}'),
(499,0.40199999999999997,0.4,0.45,0.18,1,'{any,rwd,saloon,british}'),
(504,0.528,0.9,1,0,0.5334486735870819,'{any,british,old}'),
(508,0.6,0.9,1,0.21,0.4929346040092014,'{any,british,fresh}'),
(519,0.754,0.4,0.45,0.585,0.6859280814799418,'{any,rwd,saloon,old}'),
(530,0.662,0.55,0.45,0.47,0.9611687812379854,'{any,saloon}'),
(532,0.6020000000000001,0.55,0.45,0.655,0.8746993221080255,'{any,three,hatch,old}'),
(536,0.284,0.55,0.45,0.68,0.6684491978609625,'{any,drop,old}'),
(553,0.57,0.55,0.45,0.63,0.7299270072992701,'{any,hatch}'),
(556,0.564,0.55,0.45,0.915,0.7047980482515587,'{any,three,hatch}'),
(557,0.6,0.55,0.45,0.79,0.7535245503159941,'{any,hatch,fresh}'),
(559,0.564,0.55,0.45,1,0.4235294117647059,'{any,three,hatch,two}'),
(560,0.6,0.55,0.45,0.96,0.7070135746606335,'{any,japan,hatch,fresh}'),
(564,0.5579999999999999,0.55,0.45,1,0.6013071895424837,'{any,three,japan,hatch,old}'),
(565,0.51,0.55,0.45,1,0.328719723183391,'{any,three,japan,hatch,old,two}'),
(566,0.46799999999999997,0.9,1,1,0.37282518641259316,'{any,japan,old}'),
(567,0.57,0.9,1,0.76,0.46015180265654654,'{any,three,japan}'),
(568,0.57,0.55,0.45,0.875,0.8156862745098039,'{any,hatch}'),
(572,0.594,0.55,0.45,0.98,0.3690888119953864,'{any,three,hatch,two,fresh}'),
(575,0.5579999999999999,0.55,0.45,0.93,0.8576140736668498,'{any,hatch,old}'),
(580,0.788,0.55,0.45,0.965,0.36373969877806195,'{any,three,hatch,two}'),
(641,0.768,0.4,0.45,1,0.6628003314001657,'{any,rwd,japan,hatch,old}'),
(643,0.882,0.55,0.45,0.825,0.48560700876095125,'{any,three,japan,saloon,two}'),
(644,0.9,0.55,0.45,0.99,0.40186371578334307,'{any,three,japan,hatch,fresh}'),
(676,0.732,0.55,0.45,1,0.4777545535980889,'{any,three,japan,hatch,two}'),
(795,0.714,0.55,0.45,0.805,0.7383706620723604,'{any,hatch,german,fresh}'),
(799,0.702,0.55,0.45,0.67,0.663423264042459,'{any,hatch,german}'),
(817,0.62,0.55,0.45,0.74,0.49019607843137253,'{any,saloon,german,fresh}'),
(818,0.512,0.9,0.45,0.9,0.6149732620320855,'{any,saloon,old,german}'),
(830,0.862,0.55,0.45,0.915,0.4228788289509352,'{any,three,japan,hatch,two}'),
(841,0.582,0.55,0.45,0.775,0.4801920768307323,'{any,three,japan,saloon,two}'),
(856,0.7100000000000001,0.55,0.45,1,0.4473039215686274,'{any,three,japan,hatch,old,two}'),
(857,0.588,0.55,0.45,1,0.39724980901451484,'{any,three,hatch,two}'),
(858,0.32599999999999996,0.55,0.45,0.885,0.4431548404115009,'{any,three,hatch,british,two}'),
(859,0.538,0.55,0.45,1,0.5,'{any,three,hatch,two}'),
(860,0.9,0.55,0.45,1,0.4733727810650888,'{any,three,japan,hatch,fresh}'),
(861,0.4,0.55,0.45,1,0.46783625730994155,'{any,three,hatch,two,fresh}'),
(862,0.588,0.55,0.45,1,0.4061624649859944,'{any,three,hatch,two}'),
(863,0.49600000000000005,0.55,0.45,1,0.2957607624055209,'{any,three,hatch,british,old,two}'),
(864,0.5900000000000001,0.55,0.45,0.97,0.34266133637921187,'{any,three,saloon,old,two}'),
(865,0.57,0.55,0.45,1,0.3439972480220158,'{any,three,hatch,two}'),
(866,0.702,0.55,0.45,1,0.33046926635822865,'{any,three,hatch,two,german}'),
(867,0.476,0.9,1,0.8,0.38235294117647056,'{any,three,old}'),
(868,0.494,0.4,0.45,1,0.41830065359477125,'{any,three,rwd,saloon,old,two}'),
(870,0.474,0.4,0.45,1,0.5148667782211352,'{any,rwd,hatch,old}'),
(871,0.378,0.55,0.45,1,0.31725049570389957,'{any,saloon,british,old}'),
(872,0.7160000000000001,0.4,0.45,1,0.4061624649859944,'{any,three,rwd,saloon,old,two}'),
(873,0.82,0.4,0.45,0.14,0.34471853257432006,'{any,long,rwd,german}'),
(874,0.65,0.4,0.45,0.56,0.44934640522875824,'{any,long,rwd,fresh}'),
(885,0.334,0.55,0.45,1,0.7843137254901962,'{any,hatch,old}'),
(886,0.29800000000000004,0.55,0.45,1,0.6944444444444444,'{any,hatch,old}'),
(887,0.364,0.55,0.45,0.91,0.901241230437129,'{any,drop}'),
(888,0.322,0.55,0.45,0.985,0.9272674587076211,'{any,hatch,old}'),
(890,0.4,0.55,0.45,0.7,0.49321266968325794,'{any,three,saloon,fresh}'),
(898,0.27,0.55,0.45,0.62,0.6606990622335891,'{any,three,saloon}'),
(963,0.88,0.55,0.45,0.457,0.533719644695208,'{any,long,japan,fresh}'),
(964,0.6,0.55,0.45,0.92,0.4084967320261438,'{any,hatch,fresh}'),
(965,0.6,0.55,0.45,0.995,0.5501902253438689,'{any,japan,hatch,fresh}'),
(966,0.8200000000000001,0.55,0.45,0.98,0.5190311418685121,'{any,three,japan,saloon,old,two}'),
(967,0.714,0.55,0.45,0.72,0.5238970588235294,'{any,three,japan,saloon,two}'),
(968,0.9,0.55,0.45,0.49,0.5025321386832879,'{any,long,japan,fresh}'),
(969,0.6,0.55,0.45,0.26,0.8113590263691682,'{any,saloon,fresh}'),
(976,0.5579999999999999,0.55,0.45,0.865,0.5545478103135527,'{any,three,hatch,old,two}'),
(978,0.382,0.55,0.45,0.67,0.4290137107474569,'{any,three,long,two}'),
(1001,0.742,0.4,0.45,0.65,0.49673202614379086,'{any,long,rwd,old}'),
(1003,0.748,0.4,0.45,0.67,0.513047324192835,'{any,three,long,rwd,old}'),
(1004,0.79,0.4,0.45,0.55,0.5476673427991887,'{any,long,rwd,old}'),
(1005,0.784,0.55,0.45,0.5,0.6666666666666666,'{any,three,long,old}'),
(1006,0.838,0.55,0.45,0.35,0.5811051693404634,'{any,three,long}'),
(1007,0.85,0.9,0.85,0.2,0.6045751633986928,'{any,long,fresh}'),
(1009,0.85,0.55,0.45,0.5,0.8627450980392156,'{any,long,fresh}'),
(1010,0.706,0.4,0.45,0.5,0.2823529411764706,'{any,long,rwd,old,german}'),
(1012,0.754,0.4,0.45,0.44,0.7088989441930619,'{any,long,rwd,old,german}'),
(1013,0.8079999999999999,0.4,0.45,0.25,0.7529411764705882,'{any,three,long,rwd,old,german}'),
(1015,0.596,0.4,0.45,0.6,0.6302521008403361,'{any,three,long,rwd,old,german}'),
(1016,0.632,0.4,0.45,0.4,0.738970588235294,'{any,three,long,rwd,german}'),
(1019,0.518,0.55,0.45,0.65,0.579520697167756,'{any,three,long,old,german}'),
(1020,0.608,0.55,0.45,0.5,0.5098039215686275,'{any,three,long,german}'),
(1021,0.596,0.9,0.85,0.15,0.7853736089030207,'{any,long,german}'),
(1023,0.702,0.55,0.45,0.55,0.5273833671399594,'{any,three,long,two,german}'),
(1024,0.696,0.55,0.45,0.67,0.442282176028306,'{any,three,long,two,german}'),
(1025,0.636,0.55,0.45,0.7,0.5203619909502263,'{any,three,long,old,german}'),
(1026,0.8,0.55,0.45,0.6,0.4411764705882353,'{any,three,long,fresh}'),
(1027,0.8,0.55,0.45,0.35,0.6060606060606061,'{any,long,fresh}'),
(1028,0.8,0.9,0.85,0.4,0.5147058823529411,'{any,long,fresh}'),
(1029,0.768,0.9,0.85,0.4,0.9007352941176471,'{any,long,japan}'),
(1030,0.738,0.9,0.85,0.5,0.611764705882353,'{any,three,long,japan,old,two}'),
(1031,0.714,0.9,0.45,0.52,1,'{any,long,japan,old}'),
(1032,0.744,0.9,0.85,0.6,0.7352941176470589,'{any,three,long,japan}'),
(1033,0.548,0.4,0.45,0.82,0.5732801595214357,'{any,long,rwd,old}'),
(1035,0.65,0.55,0.45,0.45,0.4933586337760911,'{any,three,long,two,fresh}'),
(1037,0.662,0.55,0.45,0.4,0.6801470588235294,'{any,three,long,two}'),
(1039,0.44200000000000006,0.4,0.45,0.62,0.4688832054560954,'{any,long,rwd,old}'),
(1040,0.526,0.55,0.45,0.55,0.4462474645030426,'{any,three,long,two}'),
(1042,0.30400000000000005,0.55,0.45,0.9,0.37967914438502676,'{any,three,long,old}'),
(1043,0.55,0.55,0.45,0.4,0.5514705882352942,'{any,three,long,british,two,fresh}'),
(1044,0.466,0.55,0.45,0.82,0.5732801595214357,'{any,three,long,british,old}'),
(1045,0.33199999999999996,0.55,0.45,0.43,0.6631697264893218,'{any,three,long,british,two}'),
(1046,0.42,0.55,0.45,0.37,0.5232767953807289,'{any,three,long,british,fresh}'),
(1048,0.32599999999999996,0.55,0.45,0.6,0.7983193277310923,'{any,long}'),
(1049,0.35,0.55,0.45,0.3,0.726643598615917,'{any,long,fresh}'),
(1050,0.8340000000000001,0.55,0.45,0.45,0.713472485768501,'{any,three,long,japan,old}'),
(1051,0.8400000000000001,0.55,0.45,0.9,0.5882352941176471,'{any,three,long,japan,old,two}'),
(1053,0.8200000000000001,0.55,0.45,0.63,0.6440532417346501,'{any,three,long,japan,old,two}'),
(1054,0.8,0.55,0.45,0.6,0.6176470588235294,'{any,three,long,japan,two,fresh}'),
(1056,0.7,0.55,0.45,0.8,0.4411764705882353,'{any,three,long,fresh}'),
(1061,0.6,0.9,1,0.1,0.47987616099071206,'{any,fresh}'),
(1065,0.8400000000000001,0.9,1,0.8,0.6225490196078431,'{any,three,japan,old}'),
(1066,0.594,0.9,1,0,0.4621848739495798,'{any,japan,fresh}'),
(1069,0.708,0.9,1,0.2,0.4084967320261438,'{any,three,japan,old}'),
(1072,0.54,0.9,1,0.4,0.6985294117647058,'{any,old}'),
(1073,0.492,0.9,1,1,0.3962848297213622,'{any,japan,old}'),
(1074,0.57,0.9,1,0,0.46176470588235297,'{any,three}'),
(1075,0.508,0.9,1,0.3,0.46366782006920415,'{any,three,british,old,two}'),
(1090,0.554,0.4,1,0.75,0.3482352941176471,'{any,rwd,old}'),
(1097,0.51,0.4,0.45,1,0.27681660899653976,'{any,three,long,rwd,old}'),
(1098,0.528,0.9,1,1,0.35294117647058826,'{any,japan,old}'),
(1106,0.632,0.4,0.45,0.625,0.8213903743315509,'{any,rwd,hatch,german}'),
(1110,0.59,0.9,0.45,0.55,0.9006085192697768,'{any,drop,german}'),
(1112,0.626,0.55,0.45,1,0.4575163398692811,'{any,three,hatch,two}'),
(1131,0.15,0.4,0.45,1,0.29411764705882354,'{any,rwd,saloon,british,old}'),
(1132,0.42599999999999993,0.4,0.45,1,0.497737556561086,'{any,rwd,drop,british,old}'),
(1133,0.5579999999999999,0.4,0.45,0.94,0.6548279689234184,'{any,three,rwd,drop,british,old,two}'),
(1135,0.582,0.55,0.45,0.9,0.8449197860962568,'{any,three,hatch,british}'),
(1137,0.474,0.55,0.45,1,0.49411764705882355,'{any,three,hatch,british,old,two}'),
(1138,0.43199999999999994,0.55,0.45,1,0.5352941176470588,'{any,hatch,british,old}'),
(1139,0.43199999999999994,0.55,0.45,0.82,0.5483549351944168,'{any,saloon,british,old}'),
(1140,0.384,0.4,0.45,1,0.33248081841432225,'{any,rwd,saloon,old}'),
(1144,0.738,0.55,0.45,0.9,0.45454545454545453,'{any,three,japan,hatch}'),
(1146,0.504,0.55,0.45,1,0.2857142857142857,'{any,three,hatch,old}'),
(1148,0.44399999999999995,0.4,0.45,1,0.2434077079107505,'{any,rwd,hatch,old}'),
(1150,0.582,0.55,0.45,0.63,0.49377415199656505,'{any,three,hatch,two}'),
(1152,0.486,0.55,0.45,1,0.3393665158371041,'{any,three,hatch,old}'),
(1153,0.44399999999999995,0.55,0.45,1,0.24868483978957434,'{any,saloon,old}'),
(1154,0.44399999999999995,0.55,0.45,1,0.35166240409207167,'{any,saloon,old}'),
(1158,0.524,0.4,0.45,0.95,0.4145658263305322,'{any,three,long,rwd,old}'),
(1159,0.414,0.4,0.45,0.95,0.42016806722689076,'{any,rwd,saloon,old}'),
(1162,0.69,0.55,0.45,0.77,0.549976087996174,'{any,three,hatch,two,german}'),
(1163,0.72,0.55,0.45,1,0.33013205282112845,'{any,three,hatch,two,german,fresh}'),
(1164,0.87,0.55,0.45,0.9,0.7486631016042781,'{any,three,japan,drop}'),
(1165,0.846,0.55,0.45,1,0.5692599620493358,'{any,three,japan,drop,old,two}'),
(1166,0.8220000000000001,0.4,0.45,0.25,0.4470588235294118,'{any,three,long,rwd,japan,old}'),
(1170,0.8200000000000001,0.9,0.45,1,0.27941176470588236,'{any,long,japan,old}'),
(1171,0.734,0.55,0.45,0.85,0.6547314578005116,'{any,three,japan,drop,old}'),
(1173,0.582,0.55,0.45,0.6,0.5840336134453781,'{any,three,hatch,two}'),
(1174,0.6,0.4,0.45,0.1,0.6656346749226006,'{any,rwd,saloon,fresh}'),
(1175,0.588,0.4,0.45,0.61,0.9098603470165045,'{any,rwd,drop}')
on conflict (id) do update set tough = excluded.tough, grip = excluded.grip, high = excluded.high,
  light = excluded.light, pull = excluded.pull, rules = excluded.rules;

-- the game's dice, the same ones the browser rolls
create or replace function public.pw_mul(a bigint, b bigint) returns bigint language sql immutable as
$$ select mod(a::numeric * b::numeric, 4294967296)::bigint $$;

create or replace function public.pw_seed(t text) returns bigint language plpgsql immutable as $$
declare h bigint := 2166136261;
begin
  for i in 1..length(t) loop h := public.pw_mul(h # ascii(substr(t, i, 1))::bigint, 16777619); end loop;
  return h;
end $$;

create or replace function public.pw_next(h bigint) returns bigint language plpgsql immutable as $$
begin
  h := public.pw_mul(h # (h >> 15), 2246822519);
  h := public.pw_mul(h # (h >> 13), 3266489917);
  return h # (h >> 16);
end $$;

create or replace function public.pw_score() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  c exp_cars%rowtype;
  day_rules text[] := '{any,any,three,long,rwd,any,any,long,three,japan,drop,saloon,hatch,british,old,two,hatch,german,british,old,any,long,rwd,any,fresh,long,german,japan,two,german,british,any,saloon,three,old,saloon,hatch,japan,old,fresh,two,rwd,british,three,drop,rwd,saloon,japan,german,drop,old,two,japan,british,rwd,hatch,german,british,long,saloon,two,old,british,hatch,japan,british,drop,long,german,two}';
  uk date := (now() at time zone 'Europe/London')::date;
  day date; rule text; seed text; s bigint;
  cond int := 100; hours float8 := 0; stranded text := null;
  u float8; dmg float8; risk float8; wait text; dusk text; camp boolean;
begin
  if new.expedition !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'Unknown expedition'; end if;
  day := new.expedition::date;
  if day < uk - 1 or day > uk then raise exception 'That expedition is not open'; end if;
  rule := day_rules[1 + mod(mod(day - date '2026-12-28', 70) + 70, 70)];
  select * into c from exp_cars where id = new.car_id;
  if not found or not (rule = any (c.rules)) then raise exception 'That car is not allowed today'; end if;
  seed := new.expedition || '|' || new.car_id || '|' || new.route || '|';
  wait := new.calls ->> 'ford'; dusk := new.calls ->> 'dusk';

  <<journey>>
  begin
    -- town
    s := pw_seed(seed || 'city');
    s := pw_next(s); u := s / 4294967296.0::float8; hours := hours + 2 * (.92::float8 + u * .16::float8);
    s := pw_next(s); u := s / 4294967296.0::float8;
    if u > c.tough + .12::float8 then
      if new.kit = 'tools' then dmg := 7;
      else
        s := pw_next(s); u := s / 4294967296.0::float8; dmg := 27 * (.7::float8 + u * .6::float8);
        s := pw_next(s); u := s / 4294967296.0::float8; cond := greatest(0, cond - floor(dmg + .5)::int);
        if cond = 0 then stranded := 'city'; end if;
        hours := hours + 1 * (.92::float8 + u * .16::float8); dmg := 0;
      end if;
    else s := pw_next(s); u := s / 4294967296.0::float8; dmg := 2 * (.7::float8 + u * .6::float8);
    end if;
    cond := greatest(0, cond - floor(dmg + .5)::int); if dmg > 0 and cond = 0 then stranded := 'city'; end if;

    -- ridge or lake
    s := pw_seed(seed || 'route');
    if new.route = 'ridge' then
      s := pw_next(s); u := s / 4294967296.0::float8; hours := hours + 4 * (.92::float8 + u * .16::float8);
      s := pw_next(s); u := s / 4294967296.0::float8;
      if u < .75::float8 - c.high * .35::float8 then
        if new.kit = 'spare' then
          cond := greatest(0, cond - 8); if cond = 0 then stranded := 'route'; end if;
          s := pw_next(s); u := s / 4294967296.0::float8; hours := hours + .3::float8 * (.92::float8 + u * .16::float8);
        else
          s := pw_next(s); u := s / 4294967296.0::float8; dmg := 38 * (.7::float8 + u * .6::float8);
          cond := greatest(0, cond - floor(dmg + .5)::int); if cond = 0 then stranded := 'route'; end if;
          s := pw_next(s); u := s / 4294967296.0::float8; hours := hours + 3 * (.92::float8 + u * .16::float8);
        end if;
      else
        s := pw_next(s); u := s / 4294967296.0::float8; dmg := (9 - c.high * 6) * (.7::float8 + u * .6::float8);
        cond := greatest(0, cond - floor(dmg + .5)::int); if cond = 0 then stranded := 'route'; end if;
      end if;
    else
      s := pw_next(s); u := s / 4294967296.0::float8; hours := hours + 9 * (.92::float8 + u * .16::float8);
      s := pw_next(s); u := s / 4294967296.0::float8;
      if u > c.tough then
        if new.kit = 'tools' then
          cond := greatest(0, cond - 9); if cond = 0 then stranded := 'route'; end if;
          s := pw_next(s); u := s / 4294967296.0::float8; hours := hours + .4::float8 * (.92::float8 + u * .16::float8);
        else
          s := pw_next(s); u := s / 4294967296.0::float8; dmg := 38 * (.7::float8 + u * .6::float8);
          cond := greatest(0, cond - floor(dmg + .5)::int); if cond = 0 then stranded := 'route'; end if;
          s := pw_next(s); u := s / 4294967296.0::float8; hours := hours + 3 * (.92::float8 + u * .16::float8);
        end if;
      else
        s := pw_next(s); u := s / 4294967296.0::float8; dmg := 3 * (.7::float8 + u * .6::float8);
        cond := greatest(0, cond - floor(dmg + .5)::int); if cond = 0 then stranded := 'route'; end if;
      end if;
    end if;
    exit journey when stranded is not null;

    -- the river
    if wait is null or wait not in ('now','wait','scout') then raise exception 'Unfinished run'; end if;
    s := pw_seed(seed || 'ford');
    s := pw_next(s); u := s / 4294967296.0::float8;
    hours := hours + (1 + case wait when 'wait' then 1 when 'scout' then .5 else 0 end)::float8 * (.92::float8 + u * .16::float8);
    risk := .9::float8 - c.grip * .45::float8 - c.high * .25::float8
      - case wait when 'wait' then .18::float8 when 'scout' then .1::float8 + (1 - c.high) * .2::float8 else 0 end;
    s := pw_next(s); u := s / 4294967296.0::float8;
    if u < risk then
      if new.kit = 'rope' then
        cond := greatest(0, cond - 10); if cond = 0 then stranded := 'ford'; end if;
        s := pw_next(s); u := s / 4294967296.0::float8; hours := hours + .5::float8 * (.92::float8 + u * .16::float8);
      else
        s := pw_next(s); u := s / 4294967296.0::float8; dmg := (case when wait = 'now' then 42 else 30 end) * (.7::float8 + u * .6::float8);
        cond := greatest(0, cond - floor(dmg + .5)::int); if cond = 0 then stranded := 'ford'; end if;
        s := pw_next(s); u := s / 4294967296.0::float8; hours := hours + 4 * (.92::float8 + u * .16::float8);
      end if;
    else
      s := pw_next(s); u := s / 4294967296.0::float8; dmg := (7 - c.high * 5) * (.7::float8 + u * .6::float8);
      cond := greatest(0, cond - floor(dmg + .5)::int); if cond = 0 then stranded := 'ford'; end if;
    end if;
    exit journey when stranded is not null;

    -- the climb
    s := pw_seed(seed || 'climb');
    s := pw_next(s); u := s / 4294967296.0::float8; hours := hours + 3 * (.92::float8 + u * .16::float8);
    s := pw_next(s); u := s / 4294967296.0::float8;
    if u < .9::float8 - c.grip * .55::float8 - c.pull * .2::float8 - c.light * .1::float8 then
      s := pw_next(s); u := s / 4294967296.0::float8; dmg := 30 * (.7::float8 + u * .6::float8);
      cond := greatest(0, cond - floor(dmg + .5)::int); if cond = 0 then stranded := 'climb'; end if;
      s := pw_next(s); u := s / 4294967296.0::float8; hours := hours + 2 * (.92::float8 + u * .16::float8);
    else
      s := pw_next(s); u := s / 4294967296.0::float8; dmg := 3 * (.7::float8 + u * .6::float8);
      cond := greatest(0, cond - floor(dmg + .5)::int); if cond = 0 then stranded := 'climb'; end if;
    end if;
    exit journey when stranded is not null;

    -- dusk in the last stretch
    if dusk is null or dusk not in ('push','camp') then raise exception 'Unfinished run'; end if;
    camp := dusk = 'camp';
    s := pw_seed(seed || 'forest');
    s := pw_next(s); u := s / 4294967296.0::float8; hours := hours + (case when camp then 11 else 3 end) * (.92::float8 + u * .16::float8);
    s := pw_next(s); u := s / 4294967296.0::float8;
    if u > c.tough + (case when camp then .3::float8 else .02::float8 end) then
      if new.kit = 'tools' then
        cond := greatest(0, cond - 9); if cond = 0 then stranded := 'forest'; end if;
      else
        s := pw_next(s); u := s / 4294967296.0::float8; dmg := (case when camp then 16 else 34 end) * (.7::float8 + u * .6::float8);
        cond := greatest(0, cond - floor(dmg + .5)::int); if cond = 0 then stranded := 'forest'; end if;
        s := pw_next(s); u := s / 4294967296.0::float8; hours := hours + 1 * (.92::float8 + u * .16::float8);
      end if;
    else
      s := pw_next(s); u := s / 4294967296.0::float8; dmg := (8 - c.high * 5) * (.7::float8 + u * .6::float8);
      cond := greatest(0, cond - floor(dmg + .5)::int); if cond = 0 then stranded := 'forest'; end if;
    end if;
  end;

  new.hours := round(hours::numeric, 2);   -- whatever the browser claimed is thrown away
  new.cond := cond;
  new.stranded_at := stranded;
  return new;
end $$;

drop trigger if exists pw_score on public.exp_runs;
create trigger pw_score before insert on public.exp_runs for each row execute function public.pw_score();

import { muscles, gear, blank, newBlock, type Exercise } from "./types.ts";
// Grouped by primary muscle, then equipment index and secondary muscle indices.
const groups = [
  "0:2,4:Bench press|Incline bench press|Close grip incline press;1:2,4:Dumbbell press|Incline dumbbell press|Floor press;1:2:Dumbbell fly;2:4:Chest press;2:2:Pec deck;3:2:Cable fly;4:4,2:Push-up|Incline push-up|Chest dip",
  "0:3:Bent-over row|Pendlay row;1:3:One-arm row|Chest-supported row;2:3:Lat pulldown|Machine row|Assisted pull-up;3:3:Seated cable row|Single-arm pulldown;3::Straight-arm pulldown;4:3:Pull-up|Chin-up|Inverted row;5:3:Kettlebell row",
  "0:4:Overhead press|Push press;1:4:Shoulder press|Arnold press;1::Lateral raise|Front raise|Reverse fly;3:1:Face pull|Cable lateral raise;2:4:Machine shoulder press;2:1:Reverse pec deck;4:4:Pike push-up",
  "0:10:Barbell curl|EZ-bar curl;1:10:Hammer curl|Incline curl|Alternating curl|Concentration curl;2:10:Preacher curl;3:10:Rope curl|Cable curl",
  "3::Rope pushdown|Overhead extension|Bar pushdown;0:0:Close-grip press;0::Skull crusher;1::Kickback|Dumbbell extension;4:0:Diamond push-up|Parallel bar dip;2:0:Machine dip",
  "0:7:Back squat|Front squat|Barbell lunge;1:7:Split squat|Walking lunge|Step-up;2:7:Leg press|Hack squat;2::Leg extension;4:7:Air squat|Reverse lunge;5:7:Goblet squat",
  "0:7,1:Romanian deadlift|Deadlift|Good morning;1:7:Dumbbell RDL;2::Seated leg curl|Lying leg curl|Standing leg curl;4:7:Nordic curl",
  "0:6:Hip thrust|Sumo deadlift;4:6:Glute bridge|Single-leg bridge;3:6:Cable kickback|Pull-through;2::Hip abduction;5:6:Kettlebell swing",
  "2::Standing calf raise|Seated calf raise|Calf press;1::Dumbbell calf raise;4::Single-leg calf raise",
  "4::Crunch|Reverse crunch|Hanging knee raise|Bicycle crunch|Dead bug|Leg raise;3::Cable crunch|Wood chop;2::Machine crunch;6::Ab wheel rollout",
  "1::Wrist curl|Reverse wrist curl|Hammer rotation;0:3:Reverse curl;6::Gripper squeeze",
  "0:1:Barbell shrug;1:1:Dumbbell shrug;2::Hip adduction;6:2:Band pull-apart",
];
const cues = [
  "Press away from the chest and return under control.",
  "Pull toward the torso and slowly reverse the movement.",
  "Keep the torso steady and control the lowering phase.",
  "Bend the elbows without swinging your torso, then lower slowly.",
  "Extend the elbows and return with control.",
  "Bend the knees under control and extend smoothly.",
  "Maintain a stable trunk throughout the movement.",
  "Keep the pelvis controlled and avoid arching the lower back.",
  "Raise the heels, pause and lower slowly.",
  "Brace your midsection and avoid using momentum.",
  "Keep the forearms steady and use a controlled range.",
  "Use a controlled range and avoid bouncing.",
];
export const catalog: Exercise[] = groups.flatMap((group, m) =>
  group.split(";").flatMap((part) => {
    const [g, s, n] = part.split(":");
    return n.split("|").map((name) => ({
      name,
      id: name.toLowerCase().replaceAll(" ", "-"),
      muscle: muscles[m],
      secondary: s ? s.split(",").map((i) => muscles[+i]) : [],
      equipment: gear[+g],
      cue:
        /fly|deck/i.test(name) && m === 0
          ? "Bring the arms together with a soft elbow bend, then open slowly."
          : /deadlift|RDL|Good morning/i.test(name)
            ? "Hinge at the hips, keep the load close and stand tall."
            : /squat|lunge/i.test(name)
              ? "Keep the feet planted during descent. Push through the floor to rise."
              : /leg curl/i.test(name)
                ? "Bend the knees against resistance, then extend slowly."
                : /Pull-up|Chin-up/i.test(name)
                  ? "Pull your torso toward the bar and lower under control."
                  : cues[m],
    }));
  }),
);
export const starters = [
  "Push Day",
  "Pull Day",
  "Leg Day",
  "Upper Body",
  "Full Body A",
  "Full Body B",
  "Strength Training",
  "Dumbbell Full Body",
].map((title, i) => ({
  ...blank(),
  title,
  items: [
    "bench-press shoulder-press lateral-raise rope-pushdown",
    "pull-up bent-over-row face-pull hammer-curl",
    "back-squat romanian-deadlift leg-extension seated-calf-raise",
    "bench-press lat-pulldown shoulder-press seated-cable-row",
    "back-squat dumbbell-press one-arm-row crunch",
    "deadlift incline-bench-press chin-up split-squat",
    "back-squat bench-press deadlift",
    "split-squat dumbbell-press one-arm-row dumbbell-rdl",
  ][i]
    .split(" ")
    .map((id) => newBlock(id, 90)),
}));

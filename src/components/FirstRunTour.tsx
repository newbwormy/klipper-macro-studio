type TourTarget = "builder" | "library" | "printer" | "preview" | "code" | "export";

export interface TourStep {
  title: string;
  text: string;
  practice?: string;
  target?: TourTarget;
  view?: "builder" | "code";
}

export const tourStorageKey = "klipper-macro-studio.tour-complete";

export function initialTourStep(): number | null {
  try {
    return localStorage.getItem(tourStorageKey) ? null : 0;
  } catch {
    return 0;
  }
}

export function createTourSteps(browser: boolean): TourStep[] {
  return [
    {
      title: "Follow a macro from blocks to playback",
      text: "DEMO_PRIME_AND_WIPE is the sample macro. A Klipper macro gives a sequence of printer commands a name you can call from a console, a slicer, or another macro. The studio turns your blocks into a config section and simulates the resulting toolpath.",
      practice: "Start with the sample. You can use the app while the tutorial is open and reopen it anytime with Tutorial.",
    },
    {
      title: "Edit the sequence",
      target: "builder",
      view: "builder",
      text: "The Macro field names the command you will call. Description documents what it does. In Visual Builder, Add block appends to Macro sequence. Klipper follows the sequence from top to bottom, so the order of homing, heating, and movement matters.",
      practice: "Add a respond block, edit its message, then use ↑ or ↓ to reorder it. Use × to remove the practice block.",
    },
    {
      title: "Read the homing condition",
      target: "builder",
      view: "builder",
      text: "The sample’s if block reads printer.toolhead.homed_axes. If the printer state lacks a fully homed XYZ, the Then branch runs G28 to establish the axes’ reference positions. An empty Else branch emits no commands.",
      practice: "Find the home block inside Then. Keep homing and clearance in mind when deciding where later moves can start.",
    },
    {
      title: "Understand motion and extrusion",
      target: "builder",
      view: "builder",
      text: "G90 treats XYZ values as destinations. G91 treats them as distances from the current position. Extrusion has its own mode, M82 for absolute E and M83 for relative E. In the sample’s M83 mode, E12 feeds 12 mm of filament. F is the feed rate in mm/min, so F1500 is 25 mm/s.",
      practice: "Find the prime-line move with Y180 and E15. Then look at the final Z15 move to see how the sample raises the nozzle afterward.",
    },
    {
      title: "Set temperatures and preserve motion modes",
      target: "builder",
      view: "builder",
      text: "The sample starts bed heating without waiting, then waits for the hotend before extruding. If a macro needs the bed at temperature before continuing, enable Wait on its bed block too. Save state captures G-code parsing state such as positioning and extrusion modes.",
      practice: "When adapting the sample, pair Save state with Restore state using the same name. Leave Move unchecked if you only want to restore the state without returning the toolhead to its saved position.",
    },
    {
      title: "Find commands and template helpers",
      target: "library",
      view: "builder",
      text: "Command library searches the selected Source by name or purpose. Klipper covers standard and optional Klipper commands. Other sources cover add-ons such as Eddy-NG and KAMP. Template helpers insert Jinja2 snippets or Kalico Python helpers depending on Macro language.",
      practice: "Choose Eddy-NG and search for tap. Read the result and its command reference. Selecting a result inserts a snippet. Check its arguments and whether your printer has the required module before using it.",
    },
    ...(browser ? [] : [
      {
        title: "Bring in your printer configuration",
        target: "printer" as const,
        text: "In Printer settings, enter the Moonraker address and click Sync, or select printer.cfg and its relevant included files together in Import Klipper Config (.cfg). The studio reads settings and macro definitions for the preview.",
        practice: "Choose an entry under Open macro and click Open in editor. Imported G-code and Jinja2 open as a raw G-code block. Export any draft you want to keep after this session.",
      },
      {
        title: "Test starting conditions and parameters",
        target: "printer" as const,
        text: "Build Volume & Limits describes the simulated machine. Pre-Run Simulation State supplies starting conditions such as homed axes and temperatures. Test Macro Params simulates arguments such as HOTEND_TEMP=220. Klipper passes arguments as strings, so the sample converts temperatures to numbers and supplies defaults for omitted values.",
        practice: "With the sample open, change Homed Axes from XYZ Homed to Not Homed and compare the evaluated G-code for G28. Try changing HOTEND_TEMP under Test Macro Params and look for the updated heater command.",
      },
    ]),
    {
      title: "Follow the path in 3D",
      target: "preview",
      text: browser
        ? "Sample playback uses a bundled run. Once you edit the block sequence, the browser previews literal commands and omits blocks that contain template syntax, including the sample’s conditional homing and parameterized heating. Use the desktop app to test how parameters and printer state change the commands."
        : "The desktop app evaluates Jinja2 with your test parameters and simulated printer state, then simulates the commands it produces. Each run shows the branch chosen for those inputs. Kalico Python macros can be edited and exported, with execution handled by Kalico on the printer.",
      practice: "Press Play, then drag the timeline to pause at a specific command. Read the active command and simulated temperatures. Use Reset to start over, or change playback speed to study a short move.",
    },
    {
      title: "Read generated code and troubleshoot",
      target: "code",
      view: "code",
      text: "Klipper config contains the named [gcode_macro ...] section, the indented gcode body, and any template logic. The second panel shows the concrete command stream used for this preview. In Jinja2, {% ... %} controls logic and { ... } inserts an expression’s value.",
      practice: browser
        ? "Compare the sample’s homing condition in Klipper config with the bundled command stream. After editing, check Preview G-code for the literal commands available to the browser."
        : "If the preview asks for a parameter, enter a test value. For Jinja2 errors, check expression syntax and imported dependencies. For movement warnings, match the line number to Evaluated G-code and check homing, bounds, and temperature.",
    },
    {
      title: "Export and verify on your printer",
      target: "export",
      view: "code",
      text: "Export .cfg saves a copy. Copy Macro puts the same Klipper config on your clipboard. To install, back up your config and put the section in an active config file, or save a separate file and reference it with [include filename.cfg] in printer.cfg. Check for an existing macro of the same name.",
      practice: "Review the coordinates, temperatures, and dependencies for your hardware. With the printer idle, reload Klipper and watch the first supervised test from the console before wiring it into your slicer.",
    },
  ];
}
export function FirstRunTour({ step, index, count, onNext, onBack, onClose }: {
  step: TourStep;
  index: number;
  count: number;
  onNext: () => void;
  onBack: () => void;
  onClose: () => void;
}) {
  return (
    <aside className="tour" aria-label="Getting started tutorial">
      <div className="tour-instructions" aria-live="polite" aria-atomic="true">
        <span className="tour-progress">Step {index + 1} of {count}</span>
        <h2>{step.title}</h2>
        <p>{step.text}</p>
        {step.practice && <p><strong>Try it.</strong> {step.practice}</p>}
      </div>
      <div className="tour-actions">
        <button type="button" onClick={onClose}>Skip tutorial</button>
        {index > 0 && <button type="button" onClick={onBack}>Back</button>}
        <button type="button" className="primary-button" onClick={onNext}>
          {index === 0 ? "Start tutorial" : index === count - 1 ? "Finish tutorial" : "Next"}
        </button>
      </div>
    </aside>
  );
}

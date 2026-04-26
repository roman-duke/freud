export type Command =
  | ["brush", number, number, number, number, number, number]
  | ["fill", number, number, number];

export type StrokeGroup = {
  // This is the stroke id, to aid with the undo/redo functionality
  id: number;

  // A line segment takes the following form:
  // ["drawing mode", "color index", "line width", "startPointX", "startPointY", "endPointX", "endPointY"]
  commands: Command[];
};

export type SingleStroke = {
  id: number;
  command: StrokeGroup["commands"][number];
};

export type StrokeConfig = {
  color: number;
  lineWidth: number;
  drawingMode: "brush" | "fill";
};

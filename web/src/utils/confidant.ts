const colors = [
   "bg-red-700",
   "bg-blue-700",
   "bg-green-700",
   "bg-yellow-700",
   "bg-purple-700",
   "bg-pink-700",
   "bg-indigo-700",
   "bg-teal-700",
];

export const getBgColor = (id: string): string => {
   return colors[parseInt(id) % colors.length];
};

export const getInitials = (name: string): string => {
   return name
      .split(" ")
      .map((n) => n[0])
      .join("");
};

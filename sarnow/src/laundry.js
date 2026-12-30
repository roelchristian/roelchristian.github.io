// Weather, clock, shadow and software views all take in the washing together.
export function laundryOut({day,temp,sky},hour) {
  return day>=65 && day<=324 && hour>=6 && hour<19 && temp>0 && sky[1]+sky[2]<=.12;
}

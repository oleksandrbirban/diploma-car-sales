export function nextApplicationId(applications) {
  const num = applications.length + 1;
  return `APP-${String(num).padStart(5, '0')}`;
}

export function nextUserId(users) {
  const num = users.length + 1;
  return `user-${num}`;
}

export function nextCarId(cars) {
  const num = cars.length + 1;
  return `car-${num}`;
}

export function nextImageId(images) {
  const num = images.length + 1;
  return `img-${num}`;
}

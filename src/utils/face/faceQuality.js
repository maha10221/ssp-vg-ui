export const calculateSharpness = (ctx, width, height) => {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  let gray = [];

  for (let i = 0; i < data.length; i += 4) {
    gray.push((data[i] + data[i + 1] + data[i + 2]) / 3);
  }

  let mean = gray.reduce((a, b) => a + b, 0) / gray.length;

  let variance =
    gray.reduce((a, b) => a + (b - mean) * (b - mean), 0) / gray.length;

  return Math.min(100, (variance / 5000) * 100);
};


export const calculateIllumination = (ctx, width, height) => {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  let total = 0;

  for (let i = 0; i < data.length; i += 4) {
    total += (data[i] + data[i + 1] + data[i + 2]) / 3;
  }

  let avg = total / (data.length / 4);

  return Math.min(100, (avg / 255) * 100);
};


export const calculatePose = (detection, landmarks) => {

  if (!landmarks || landmarks.length < 468) return 0;

  const leftEye = landmarks[33];
  const rightEye = landmarks[263];
  const nose = landmarks[1];

  const dx = rightEye.x - leftEye.x;
  const dy = rightEye.y - leftEye.y;

  const interocular = Math.hypot(dx, dy) || 1e-6;

  const rollDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  const midEyeX = (rightEye.x + leftEye.x) / 2;
  const midEyeY = (rightEye.y + leftEye.y) / 2;

  const yawDeg = ((nose.x - midEyeX) / interocular) * 90;
  const pitchDeg = ((nose.y - midEyeY) / interocular) * 90;

  const score = (ang, tol) => {
    const a = Math.abs(ang);

    if (a <= tol) return 100;
    if (a >= 2 * tol) return 0;

    return Math.round(100 * (1 - (a - tol) / tol));
  };

  const yawScore = score(yawDeg, 20);
  const pitchScore = score(pitchDeg, 20);
  const rollScore = score(rollDeg, 15);

  const pose = Math.round(
    0.4 * yawScore +
    0.4 * pitchScore +
    0.2 * rollScore
  );

  return {
    pose,
    yawDeg,
    pitchDeg,
    rollDeg
  };
};


export const calculateExpression = (landmarks) => {

  if (!landmarks || landmarks.length < 468) return 0;

  // mouth corners
  const leftMouth = landmarks[61];
  const rightMouth = landmarks[291];

  // upper / lower lip
  const topLip = landmarks[13];
  const bottomLip = landmarks[14];

  // cheeks
  const leftCheek = landmarks[50];
  const rightCheek = landmarks[280];

  // mouth width
  const mouthWidth = Math.hypot(
    leftMouth.x - rightMouth.x,
    leftMouth.y - rightMouth.y
  );

  // mouth height
  const mouthHeight = Math.hypot(
    topLip.x - bottomLip.x,
    topLip.y - bottomLip.y
  );

  // cheek distance
  const cheekWidth = Math.hypot(
    leftCheek.x - rightCheek.x,
    leftCheek.y - rightCheek.y
  );

  // normalized smile ratio
  const smileRatio = mouthWidth / cheekWidth;

  // normalized open mouth ratio
  const openRatio = mouthHeight / mouthWidth;

  let score = 0;

  // smiling increases width
  if (smileRatio > 0.52) score += 40;
  if (smileRatio > 0.56) score += 30;
  if (smileRatio > 0.60) score += 30;

  // avoid counting wide open mouth
  if (openRatio > 0.30) score -= 50;

  return Math.max(0, Math.min(100, score));
};

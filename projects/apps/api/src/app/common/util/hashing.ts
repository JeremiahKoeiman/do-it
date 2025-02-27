import * as bcrypt from 'bcrypt';

const generateSalt = async (): Promise<string | undefined> => {
  try {
    return await bcrypt.genSalt(10);
  } catch (error) {
    await generateSalt();
  }

  return undefined;
};

export const hash = async (value: string): Promise<string> => {
  const generatedSalt = await generateSalt();

  return await bcrypt.hash(value, generatedSalt);
};

export const isHashMatch = async (valueToCompare: string, hashedValue: string): Promise<boolean> =>
  await bcrypt.compare(valueToCompare, hashedValue);

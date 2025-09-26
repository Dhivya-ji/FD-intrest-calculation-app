'use server';

/**
 * @fileOverview Dynamically adjusts interest rates based on investor category using GenAI.
 *
 * - adjustInterestRate - A function that adjusts the interest rate based on the investor category.
 * - AdjustInterestRateInput - The input type for the adjustInterestRate function.
 * - AdjustInterestRateOutput - The return type for the adjustInterestRate function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdjustInterestRateInputSchema = z.object({
  investorCategory: z
    .string()
    .describe("The investor's category (e.g., 'senior citizen', 'woman', 'general')."),
  baseInterestRate: z
    .number()
    .describe('The base interest rate before any adjustments.'),
});
export type AdjustInterestRateInput = z.infer<typeof AdjustInterestRateInputSchema>;

const AdjustInterestRateOutputSchema = z.object({
  adjustedInterestRate: z
    .number()
    .describe('The adjusted interest rate based on the investor category.'),
});
export type AdjustInterestRateOutput = z.infer<typeof AdjustInterestRateOutputSchema>;

export async function adjustInterestRate(
  input: AdjustInterestRateInput
): Promise<AdjustInterestRateOutput> {
  return adjustInterestRateFlow(input);
}

const prompt = ai.definePrompt({
  name: 'adjustInterestRatePrompt',
  input: {schema: AdjustInterestRateInputSchema},
  output: {schema: AdjustInterestRateOutputSchema},
  prompt: `You are an expert financial advisor.

  Based on the investor category, you will adjust the base interest rate to provide preferential rates where applicable.

  Investor Category: {{{investorCategory}}}
  Base Interest Rate: {{{baseInterestRate}}}

  Adjusted Interest Rate:`, // The prompt should guide the model to provide the adjusted interest rate.  Do not include extra explanation in the response, only the rate.
});

const adjustInterestRateFlow = ai.defineFlow(
  {
    name: 'adjustInterestRateFlow',
    inputSchema: AdjustInterestRateInputSchema,
    outputSchema: AdjustInterestRateOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

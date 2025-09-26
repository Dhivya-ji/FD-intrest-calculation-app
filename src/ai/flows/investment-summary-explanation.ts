'use server';

/**
 * @fileOverview An AI agent that answers questions about an investment summary.
 *
 * - getInvestmentExplanation - A function that answers questions about an investment summary.
 * - GetInvestmentExplanationInput - The input type for the getInvestmentExplanation function.
 * - GetInvestmentExplanationOutput - The return type for the getInvestmentExplanation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetInvestmentExplanationInputSchema = z.object({
  investmentAmount: z.number().describe('The amount invested.'),
  tenure: z.number().describe('The investment tenure in years.'),
  interestRate: z.number().describe('The interest rate as a decimal (e.g., 0.05 for 5%).'),
  investorCategory: z.string().describe('The category of the investor (e.g., senior citizen, woman, general).'),
  question: z.string().describe('The user question about the investment summary.'),
});
export type GetInvestmentExplanationInput = z.infer<typeof GetInvestmentExplanationInputSchema>;

const GetInvestmentExplanationOutputSchema = z.object({
  answer: z.string().describe('The answer to the user question about the investment summary.'),
});
export type GetInvestmentExplanationOutput = z.infer<typeof GetInvestmentExplanationOutputSchema>;

export async function getInvestmentExplanation(input: GetInvestmentExplanationInput): Promise<GetInvestmentExplanationOutput> {
  return investmentExplanationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'investmentExplanationPrompt',
  input: {schema: GetInvestmentExplanationInputSchema},
  output: {schema: GetInvestmentExplanationOutputSchema},
  prompt: `You are an expert financial advisor.

  Based on the following investment summary, answer the user's question.

  Investment Amount: {{{investmentAmount}}}
  Tenure: {{{tenure}}} years
  Interest Rate: {{{interestRate}}}
  Investor Category: {{{investorCategory}}}

  Question: {{{question}}}

  Answer:`, 
});

const investmentExplanationFlow = ai.defineFlow(
  {
    name: 'investmentExplanationFlow',
    inputSchema: GetInvestmentExplanationInputSchema,
    outputSchema: GetInvestmentExplanationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

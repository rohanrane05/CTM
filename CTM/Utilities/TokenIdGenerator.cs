using CTM.Data;
using Microsoft.EntityFrameworkCore;

namespace CTM.Utilities
{
    public static class TokenIdGenerator
    {
        /// <summary>
        /// Generates a unique token ID in the format #TKN-YYYY-XXX
        /// </summary>
        public static string GenerateTokenId(AppDbContext context)
        {
            try
            {
                var year = DateTime.UtcNow.Year;
                var prefix = $"#TKN-{year}-";
                
                // Get the highest number for this year
                // Use AsNoTracking for better performance and to avoid tracking issues
                var existingTokens = context.Tickets
                    .AsNoTracking()
                    .Where(t => t.TokenId != null && t.TokenId.StartsWith(prefix))
                    .Select(t => t.TokenId!)
                    .ToList();
                
                int maxNumber = 0;
                foreach (var token in existingTokens)
                {
                    if (string.IsNullOrEmpty(token)) continue;
                    var numberPart = token.Replace(prefix, "");
                    if (int.TryParse(numberPart, out int number))
                    {
                        maxNumber = Math.Max(maxNumber, number);
                    }
                }
                
                // Increment and format
                maxNumber++;
                var tokenId = $"{prefix}{maxNumber:D3}";
                
                // Verify it's not empty
                if (string.IsNullOrEmpty(tokenId))
                {
                    throw new Exception("Generated token ID is empty");
                }
                
                return tokenId;
            }
            catch (Exception ex)
            {
                // Fallback if there's any issue - always return a valid token
                var year = DateTime.UtcNow.Year;
                var timestamp = Math.Abs(DateTime.UtcNow.Ticks % 1000000);
                var fallbackToken = $"#TKN-{year}-{timestamp:D3}";
                Console.WriteLine($"TokenId generation error: {ex.Message}, using fallback: {fallbackToken}");
                return fallbackToken;
            }
        }
    }
}


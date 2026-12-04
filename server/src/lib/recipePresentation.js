import { User } from '../models/User.js';

export async function recipeSummary(recipe) {
  const authorId = recipe.authorId;
  const author = authorId && typeof authorId === 'object'
    ? authorId
    : await User.findById(authorId).select('fullName username avatarUrl').lean();
  return {
    id: String(recipe._id ?? recipe.id), slug: recipe.slug, title: recipe.title, description: recipe.description,
    image: recipe.image ?? null, cuisine: recipe.cuisine, category: recipe.category, difficulty: recipe.difficulty,
    totalTime: recipe.totalTime, servings: recipe.servings, dietary: recipe.dietary, status: recipe.status,
    author: author ? { id: String(author._id ?? author.id), fullName: author.fullName, username: author.username, avatarUrl: author.avatarUrl } : { id: null, fullName: 'Former member', username: null, avatarUrl: null },
    createdAt: recipe.createdAt,
  };
}

import httpStatus from 'http-status';
import prisma from '../../../shared/prisma';
import ApiError from '../../../errors/ApiErrors';
import {RequesterContext,CreatePortfolioData,CreatePortfoliosData,UpdatePortfolioData} from './Portfolio.interface';
import { aiSuggest } from "../../../shared/aiPromt";

const createPortfolio = async (data: CreatePortfolioData, requester: RequesterContext) => {
  const result = await prisma.portfolio.create({
    data: {
      ...data,
      userId: requester.id,
    },
  });
  return result;
};

const createPortfolios = async (data: CreatePortfoliosData, requester: RequesterContext) => {
  const results = await Promise.all(
    data.images.map((img) =>
      prisma.portfolio.create({
        data: {
          image: img,
          title: data.title,
          category: data.category,
          userId: requester.id,
        },
      })
    )
  );
  return results;
};

const getPortfolioList = async (filter?: { userId?: string; category?: string }) => {
  const result = await prisma.portfolio.findMany({
    where: {
      userId: filter?.userId,
      category: filter?.category,
    },
    orderBy: { createdAt: 'desc' },
  });
  return result;
};

const getPortfolioById = async (id: string) => {
  const result = await prisma.portfolio.findUnique({ where: { id } });
  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Portfolio item not found');
  }
  return result;
};

const updatePortfolio = async (
  id: string,
  data: UpdatePortfolioData,
  requester: RequesterContext
) => {
  const existing = await prisma.portfolio.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Portfolio item not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOwner = existing.userId === requester.id;
  if (!isAdmin && !isOwner) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'Forbidden: only owner or admin can update'
    );
  }

  const result = await prisma.portfolio.update({ where: { id }, data });
  return result;
};

const deletePortfolio = async (id: string, requester: RequesterContext) => {
  const existing = await prisma.portfolio.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Portfolio item not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOwner = existing.userId === requester.id;
  if (!isAdmin && !isOwner) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'Forbidden: only owner or admin can delete'
    );
  }

  const deleted = await prisma.portfolio.delete({ where: { id } });
  return deleted;
};

const makeBio = async (prompt: string) => {
  try {
    const suggestions = await aiSuggest(prompt);
    return { suggestions };
  } catch (error) {
    console.error('Unable to generate bio suggestions', error);
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      'Unable to generate bio suggestions at this time'
    );
  }
};

export const portfolioService = {
  createPortfolio,
  createPortfolios,
  getPortfolioList,
  getPortfolioById,
  updatePortfolio,
  deletePortfolio,
  makeBio
};



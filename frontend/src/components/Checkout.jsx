import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { createOrder, createRazorpayOrder, verifyPayment } from '../services/api';

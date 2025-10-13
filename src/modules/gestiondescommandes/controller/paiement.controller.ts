import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { Produit } from "../../gestiondesproduits/entity/Produit";
import { In } from 'typeorm';

const bodyParser = require('body-parser');
const stripe = require('stripe')('sk_test_51JDXTeGXfBDkYkwpsHXgqGpFbtay0grpfvyn1DT0sSiJWoY13FkA6VMXFuvdwndGqBjwzLs6HKv6KBxzy7XiTMSG00suPrWRZp');



export const getProductsFromItems = async (req: Request, res: Response) => {
    try {
        const itemIds = req.body.items.map((item: { id: number, quantity: number }) => item.id);
        console.log("itemIds", itemIds);
        const productRepository = await myDataSource.getRepository(Produit);
        const products = await productRepository.find({
            where: {
              id: In(itemIds)
            }
        });
        // console.log("products", products);
        return products;
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la récupération des produits', error });
    }
};


export const createCheckoutSession = async (req: Request, res: Response) => {
    
    try {
        const produits = await getProductsFromItems(req, res);
        // console.log("la liste des produits", produits );

        const session = await stripe.checkout.sessions.create({
          payment_method_types: ['card'],
          line_items: produits.map((product, index) => ({
            price_data: {
              currency: 'xof',
              product_data: {
                name: product.title,
              },
            //   unit_amount: product.price * 100,
              unit_amount: product.price,
            },
            quantity: req.body.items[index].quantity,
          })),
          mode: 'payment',
          // success_url: `${req.headers.origin}/account/complete?sid={CHECKOUT_SESSION_ID}`,
          success_url: `${req.headers.origin}/account/complete?sid={CHECKOUT_SESSION_ID}`,
          cancel_url: `${req.headers.origin}/account/payment`,
        });
        
        // console.log("session", res.json({ id: session.id }));
        // res.json({ id: session.id });
        const message = `La session de paiement a bien été créée.`;
        return success(res,200,{ id: session.id }, message);
    } catch (error) {
        // res.status(500).json({ error: error.message });
        console.log("error session", error, error.message);
        const message = `mesage d'erreur.`;
        return generateServerErrorCode(res, 500, error, error.message)
    }
};


export const getStripeSession = async (req: Request, res: Response) => {
  const { sessionId } = req.body;
    try {
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        const responsePayload = {
          payment_intent: session.payment_intent,
          amount_total: session.amount_total,
          currency: session.currency,
          customer_email: session.customer_email,
        };
       
        const message = `La session de paiement a bien été récupérée.`;
        return success(res,200,responsePayload, message);
    } catch (error) {
        // res.status(500).json({ error: error.message });
        console.log("error session", error, error.message);
        const message = `Erreur lors de la récupération de la session Stripe.`;
        return generateServerErrorCode(res, 500, error, message);
    }
}

export const myStripeWebhook = async (req: Request, res: Response) => {
     const sig = req.headers['stripe-signature'];
     let event;
     try {
         event = stripe.webhooks.constructEvent(req.body, sig, 'whsec_BieLkebLWj5AldfquQHSsDx5o37J5wOA');
     } catch (err) {
         return res.status(400).send(`Webhook Error: ${err.message}`);
     }
     // Handle the event
      switch (event.type) {
        case 'payment_intent.succeeded':
            const paymentIntent = event.data.object;
            console.log('PaymentIntent was successful!');
            break;
        case 'payment_intent.payment_failed':
            const paymentIntent2 = event.data.object;
            console.log('PaymentIntent was failed!');
            break;
        case 'invoice.payment_failed':
            const invoice = event.data.object;
            console.log('Invoice payment failed.');
            break;
        //case 'checkout.session.completed':
          //  const session = event.data.object;
            //console.log('PaymentIntent was successful!');
            // Fulfill the purchase...
           // break;
        default:
            // Unexpected event type
            return res.status(400).end();
     }
     // Return a response to acknowledge receipt of the event
     res.json({ received: true });
}



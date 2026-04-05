import { inngest } from '../inngest'
import { logger } from '../../utils/logger'
import { UserModel } from '../../models/user'
import { CodebaseModel } from '../../models/codebase'
import { vercel } from '../../utils/vercel'
import { VERCEL_JSON_CONFIG } from '../../constants/vercel'
import pusher from '../../utils/pusher'
import { DEPLOYMENT_EVENT_STATUS, DEPLOYMENT_ALIAS_EVENT, DEPLOYMENT_FAILED_EVENT } from '../../constants/constants'
import { DeployedModel } from '../../models/deployed'

export const deployFunction = inngest.createFunction(
    { id: 'deploy-function' },
    { event: 'deploy-codebase' },
    async ({ event }) => {
        try {
            const { userId, sessionId } = event.data
            const user = await UserModel.findById(userId)

            if (!user) throw new Error('User not found')
            
            const codebase = await CodebaseModel.findOne({ userId, sessionId })
            if (!codebase) throw new Error('Code not found')

            let projectName = `${user.portfolioDetails.portfolioName.firstName}-${user.portfolioDetails.portfolioName.lastName}-${userId.toString().slice(userId.toString().length - 4, userId.toString().length)}`
            projectName = projectName.replace(/\s/g, '-').toLowerCase()

            const files = [
                {
                    file: 'public/index.html',
                    data: codebase.code.html
                },
                {
                    file: 'public/style.css',
                    data: codebase.code.css
                },
                {
                    file: 'public/script.js',
                    data: codebase.code.js
                },
                {
                    file: 'vercel.json',
                    data: VERCEL_JSON_CONFIG
                }
            ]


            // Before creating the deployment
            let isProjectCreated = false
            const projects = await vercel.projects.getProjects({search: projectName})

            if (projects.projects.length > 0) 
                isProjectCreated = true

            if (!isProjectCreated) {
                try {
                    await vercel.projects.createProject({
                        requestBody: {
                            name: projectName,
                            framework: undefined,
                            publicSource: true,
                            ssoProtection: null
                        },
                    })
                    logger.info(`Project ${projectName} created successfully`)
                } catch (error) {
                    // @ts-ignore
                    if (error.response?.status === 409) {
                        logger.info(`Project ${projectName} already exists`);
                    } else {
                        logger.error('Project creation error:', error)
                        throw error
                    }
                }
            }

            const response = await vercel.deployments.createDeployment({
                requestBody: {
                    files,
                    name: projectName,
                    target: 'production',
                    projectSettings: {
                        framework: null,
                        devCommand: null,
                        installCommand: null,
                        buildCommand: null,
                        outputDirectory: "public"
                    },
                    
                },
            })

            const deploymentId = response.id

            // Check deployment status
            let deploymentStatus
            let deploymentURL
            do {
                await new Promise((resolve) => setTimeout(resolve, 5000)) // Wait 5 seconds between checks

                const statusResponse = await vercel.deployments.getDeployment({
                    idOrUrl: deploymentId,
                    withGitRepoInfo: 'true',
                })

                deploymentStatus = statusResponse.status
                deploymentURL = statusResponse.url
                
                await pusher.trigger(userId.toString(), DEPLOYMENT_EVENT_STATUS, {
                    deploymentId,
                    deploymentStatus,
                    deploymentURL
                })
            } while (
                deploymentStatus === 'BUILDING' ||
                deploymentStatus === 'INITIALIZING'
            )

            if (deploymentStatus === 'READY') {
                console.log('about to assing alias')
                const aliasResponse = await vercel.aliases.assignAlias({
                    id: deploymentId,
                    requestBody: {
                        alias: `${projectName}.vercel.app`,
                        redirect: null,
                    },
                })

                await pusher.trigger(userId.toString(), DEPLOYMENT_ALIAS_EVENT, {
                    alias: aliasResponse.alias
                })

                const deployed = await DeployedModel.findOneAndUpdate({ userId }, {
                    sessionId,
                    projectName,
                    deployedUrl: deploymentURL,
                    alias: aliasResponse.alias,
                    deploymentId
                }, { upsert: true, new: true })

                await UserModel.findOneAndUpdate({ userId }, {
                    deployed: deployed._id
                })

                logger.info('Deployment completed successfully')
                return { response: 'Deployment completed successfully' }
            } else {
                try {
                    await pusher.trigger(userId.toString(), DEPLOYMENT_FAILED_EVENT, {
                        deploymentId,
                        deploymentStatus,
                        deploymentURL
                    })
                } catch (error) {
                    logger.error('Pusher error:', error)
                    return { response: error }
                }
                logger.info('Deployment failed')
                return { response: 'Deployment failed' }
            }
        } catch (error) {
            logger.error('Deploy function error:', error)
            return { response: error }
        }
    }
)



















// import { inngest } from '../inngest';
// import { logger } from '../../utils/logger';
// import { UserModel } from '../../models/user';
// import { CodebaseModel } from '../../models/codebase';
// import { vercel } from '../../utils/vercel';
// import { VERCEL_JSON_CONFIG } from '../../constants/vercel';
// import pusher from '../../utils/pusher';
// import { DEPLOYMENT_EVENT_STATUS, DEPLOYMENT_ALIAS_EVENT, DEPLOYMENT_FAILED_EVENT } from '../../constants/constants';
// import { DeployedModel } from '../../models/deployed';

// async function ensurePublicAccess(vercel: any, projectName: string) {
//     try {
//         // Retry logic for finding the project to handle timing issues
//         let project;
//         for (let attempt = 1; attempt <= 3; attempt++) {
//             try {
//                 project = await vercel.projects.findProject({ idOrName: projectName });
//                 break;
//             } catch (error) {
//                 if (attempt === 3) throw error;
//                 await new Promise((resolve) => setTimeout(resolve, 2000)); // Wait 2 seconds before retrying
//             }
//         }

//         // Check if protection is already disabled
//         if (project.protection?.deployment !== 'none') {
//             await vercel.projects.updateProject({
//                 idOrName: projectName,
//                 requestBody: {
//                     protection: {
//                         deployment: 'none',
//                         preview: 'none',
//                     },
//                 },
//             });
//             logger.info(`Updated protection settings for ${projectName}`);
//         }
//     } catch (error) {
//         logger.error(`Error checking/updating project ${projectName}:`, error);
//         throw error;
//     }
// }

// async function updateProjectWithRetry(vercel: any, projectName: string, maxRetries = 3, delayMs = 5000) {
//     for (let attempt = 1; attempt <= maxRetries; attempt++) {
//         try {
//             await vercel.projects.updateProject({
//                 idOrName: projectName,
//                 requestBody: {
//                     protection: {
//                         deployment: 'none',
//                         preview: 'none',
//                     },
//                 },
//             });
//             logger.info(`Project ${projectName} updated successfully`);
//             return;
//         } catch (error) {
//             if (attempt === maxRetries) {
//                 logger.error(`Failed to update project ${projectName} after ${maxRetries} attempts:`, error);
//                 throw error;
//             }
//             logger.warn(`Attempt ${attempt} failed, retrying after ${delayMs}ms...`);
//             await new Promise((resolve) => setTimeout(resolve, delayMs));
//         }
//     }
// }

// export const deployFunction = inngest.createFunction(
//     { id: 'deploy-function' },
//     { event: 'deploy-codebase' },
//     async ({ event }) => {
//         try {
//             const { userId, sessionId } = event.data;
//             const user = await UserModel.findById(userId);

//             if (!user) throw new Error('User not found');

//             const codebase = await CodebaseModel.findOne({ userId, sessionId });
//             if (!codebase) throw new Error('Code not found');

//             let projectName = `${user.portfolioDetails.portfolioName.firstName}-${user.portfolioDetails.portfolioName.lastName}-${userId.toString().slice(-4)}`;
//             projectName = projectName.replace(/\s/g, '-').toLowerCase();

//             // Check if project already exists
//             let project;
//             try {
//                 project = await vercel.projects.getProjects({ search: projectName });
//                 logger.info(`Project ${projectName} already exists`);
//             } catch (error) {
//                 // If project doesn't exist, create it
//                 try {
//                     project = await vercel.projects.createProject({
//                         requestBody: {
//                             name: projectName,
//                             framework: undefined,
//                             publicSource: true,
//                             // Omit ssoProtection to avoid enabling protection
//                         },
//                     });
//                     logger.info(`Project ${projectName} created successfully`);
//                 } catch (createError) {
//                     if (createError.response?.status === 409) {
//                         logger.info(`Project ${projectName} already exists`);
//                     } else {
//                         logger.error('Project creation error:', createError);
//                         throw createError;
//                     }
//                 }
//             }

//             // Ensure public access
//             await ensurePublicAccess(vercel, projectName);

//             const files = [
//                 { file: 'public/index.html', data: codebase.code.html },
//                 { file: 'public/style.css', data: codebase.code.css },
//                 { file: 'public/script.js', data: codebase.code.js },
//                 { file: 'vercel.json', data: VERCEL_JSON_CONFIG },
//             ];

//             const response = await vercel.deployments.createDeployment({
//                 requestBody: {
//                     files,
//                     name: projectName,
//                     target: 'production',
//                     projectSettings: {
//                         framework: null,
//                         devCommand: null,
//                         installCommand: null,
//                         buildCommand: null,
//                         outputDirectory: 'public',
//                     },
//                 },
//             });

//             const deploymentId = response.id;
//             let deploymentStatus;
//             let deploymentURL;

//             do {
//                 await new Promise((resolve) => setTimeout(resolve, 5000)); // Wait 5 seconds between checks
//                 const statusResponse = await vercel.deployments.getDeployment({
//                     idOrUrl: deploymentId,
//                     withGitRepoInfo: 'true',
//                 });

//                 deploymentStatus = statusResponse.status;
//                 deploymentURL = statusResponse.url;

//                 await pusher.trigger(userId.toString(), DEPLOYMENT_EVENT_STATUS, {
//                     deploymentId,
//                     deploymentStatus,
//                     deploymentURL,
//                 });
//             } while (deploymentStatus === 'BUILDING' || deploymentStatus === 'INITIALIZING');

//             if (deploymentStatus === 'READY') {
//                 const aliasResponse = await vercel.aliases.assignAlias({
//                     id: projectName,
//                     requestBody: {
//                         alias: `${projectName}.vercel.app`,
//                         redirect: null,
//                     },
//                 });

//                 // Ensure protection is disabled again
//                 await updateProjectWithRetry(vercel, projectName);

//                 await pusher.trigger(userId.toString(), DEPLOYMENT_ALIAS_EVENT, {
//                     alias: aliasResponse.alias,
//                 });

//                 await DeployedModel.findOneAndUpdate(
//                     { userId },
//                     {
//                         sessionId,
//                         projectName,
//                         deployedUrl: deploymentURL,
//                         alias: aliasResponse.alias,
//                         deploymentId,
//                     },
//                     { upsert: true }
//                 );

//                 logger.info('Deployment completed successfully');
//                 return { response: 'Deployment completed successfully' };
//             } else {
//                 await pusher.trigger(userId.toString(), DEPLOYMENT_FAILED_EVENT, {
//                     deploymentId,
//                     deploymentStatus,
//                     deploymentURL,
//                 });
//                 logger.info('Deployment failed');
//                 return { response: 'Deployment failed' };
//             }
//         } catch (error) {
//             logger.error('Deploy function error:', error);
//             return { response: error };
//         }
//     }
// );
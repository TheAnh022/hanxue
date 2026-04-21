package com.example.hanhoc.ui.nav

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Article
import androidx.compose.material.icons.filled.Chat
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Style
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.navigation
import androidx.navigation.compose.rememberNavController
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.ui.Alignment
import com.example.hanhoc.ui.auth.AuthViewModel
import com.example.hanhoc.ui.auth.LoginScreen
import com.example.hanhoc.ui.auth.RegisterScreen
import com.example.hanhoc.ui.auth.SessionState
import com.example.hanhoc.ui.conversation.ConversationListScreen
import com.example.hanhoc.ui.home.HomeScreen
import com.example.hanhoc.ui.profile.ProfileScreen
import com.example.hanhoc.ui.reading.ReadingScreen
import com.example.hanhoc.ui.srs.SrsScreen

private data class Tab(val route: String, val label: String, val icon: ImageVector)

private val tabs = listOf(
    Tab(Routes.HOME, "Trang chủ", Icons.Filled.Home),
    Tab(Routes.SRS, "Ôn tập", Icons.Filled.Style),
    Tab(Routes.CONVERSATION, "Hội thoại", Icons.Filled.Chat),
    Tab(Routes.READING, "Đọc", Icons.Filled.Article),
    Tab(Routes.PROFILE, "Tôi", Icons.Filled.Person),
)

@Composable
fun HanHocApp(authViewModel: AuthViewModel = hiltViewModel()) {
    val session by authViewModel.session.collectAsStateWithLifecycle()

    if (session is SessionState.Loading) {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            CircularProgressIndicator()
        }
        return
    }

    val navController = rememberNavController()
    val loggedIn = session is SessionState.LoggedIn

    NavHost(
        navController = navController,
        startDestination = if (loggedIn) Routes.GRAPH_MAIN else Routes.GRAPH_AUTH,
    ) {
        navigation(startDestination = Routes.LOGIN, route = Routes.GRAPH_AUTH) {
            composable(Routes.LOGIN) {
                LoginScreen(
                    onLoggedIn = {
                        navController.navigate(Routes.GRAPH_MAIN) {
                            popUpTo(Routes.GRAPH_AUTH) { inclusive = true }
                        }
                    },
                    onGoRegister = { navController.navigate(Routes.REGISTER) },
                )
            }
            composable(Routes.REGISTER) {
                RegisterScreen(
                    onRegistered = {
                        navController.navigate(Routes.GRAPH_MAIN) {
                            popUpTo(Routes.GRAPH_AUTH) { inclusive = true }
                        }
                    },
                    onBack = { navController.popBackStack() },
                )
            }
        }

        composable(Routes.GRAPH_MAIN) {
            MainScaffold(
                onLogout = {
                    navController.navigate(Routes.GRAPH_AUTH) {
                        popUpTo(Routes.GRAPH_MAIN) { inclusive = true }
                    }
                },
            )
        }
    }
}

@Composable
private fun MainScaffold(
    onLogout: () -> Unit,
    authViewModel: AuthViewModel = hiltViewModel(),
) {
    val isLoggedIn by authViewModel.isLoggedIn.collectAsStateWithLifecycle()
    LaunchedEffect(isLoggedIn) { if (!isLoggedIn) onLogout() }

    val tabNav = rememberNavController()
    val backStack by tabNav.currentBackStackEntryAsState()
    val currentRoute = backStack?.destination?.route

    Scaffold(
        bottomBar = {
            NavigationBar {
                tabs.forEach { tab ->
                    NavigationBarItem(
                        selected = currentRoute == tab.route,
                        onClick = {
                            tabNav.navigate(tab.route) {
                                popUpTo(tabNav.graph.findStartDestination().id) { saveState = true }
                                launchSingleTop = true
                                restoreState = true
                            }
                        },
                        icon = { Icon(tab.icon, contentDescription = tab.label) },
                        label = { Text(tab.label) },
                    )
                }
            }
        },
    ) { padding ->
        NavHost(
            navController = tabNav,
            startDestination = Routes.HOME,
            modifier = Modifier.padding(padding),
        ) {
            composable(Routes.HOME) { HomeScreen() }
            composable(Routes.SRS) { SrsScreen() }
            composable(Routes.CONVERSATION) { ConversationListScreen() }
            composable(Routes.READING) { ReadingScreen() }
            composable(Routes.PROFILE) { ProfileScreen(authViewModel) }
        }
    }
}

@Suppress("unused")
private fun NavHostController.isOn(route: String, current: String?): Boolean =
    current == route || (currentDestination?.hierarchy?.any { it.route == route } == true)
